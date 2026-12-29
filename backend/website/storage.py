import json
import mimetypes
import os
import re
import urllib.error
import urllib.request
import uuid
from urllib.parse import quote, urlencode

from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible

SEED_BERITA_RE = re.compile(r"^berita/berita-\d+\.png$")


@deconstructible
class VercelBlobStorage(Storage):
    """Django storage backend untuk Vercel Blob (public object storage)."""

    api_base_url = "https://vercel.com/api/blob"
    api_version = "13"

    def __init__(self, token: str | None = None, location: str = "media"):
        self.token = (
            token
            or getattr(settings, "BLOB_READ_WRITE_TOKEN", "")
            or os.environ.get("BLOB_READ_WRITE_TOKEN", "")
        ).strip()
        self.location = location.strip("/")
        if not self.token:
            raise ValueError("BLOB_READ_WRITE_TOKEN wajib diatur untuk VercelBlobStorage.")
        parts = self.token.split("_")
        if len(parts) < 5 or not parts[3]:
            raise ValueError("Format BLOB_READ_WRITE_TOKEN tidak valid.")
        self.store_id = parts[3]

    def _clean_pathname(self, name: str) -> str:
        clean = name.replace("\\", "/").lstrip("/")
        if self.location and not clean.startswith(f"{self.location}/"):
            return f"{self.location}/{clean}"
        return clean

    def _headers(self, extra: dict[str, str] | None = None) -> dict[str, str]:
        headers = {
            "Authorization": f"Bearer {self.token}",
            "x-api-version": self.api_version,
            "x-vercel-blob-store-id": self.store_id,
        }
        if extra:
            headers.update(extra)
        return headers

    def get_available_name(self, name: str, max_length: int | None = None) -> str:
        clean = name.replace("\\", "/").lstrip("/")
        # Beri suffix pendek untuk unggahan berita baru agar tidak saling menimpa
        if clean.startswith("berita/") and not SEED_BERITA_RE.match(clean):
            root, ext = os.path.splitext(clean)
            suffix = f"_{uuid.uuid4().hex[:8]}"
            limit = (max_length or 100) - len(self.location) - 2
            max_root = max(8, limit - len(suffix) - len(ext))
            clean = f"{root[:max_root]}{suffix}{ext}"
        return clean

    def _save(self, name: str, content) -> str:
        pathname = self._clean_pathname(name)
        if hasattr(content, "seek"):
            content.seek(0)
        data = content.read()
        if isinstance(data, str):
            data = data.encode("utf-8")

        content_type = (
            getattr(content, "content_type", None)
            or mimetypes.guess_type(pathname)[0]
            or "application/octet-stream"
        )
        url = f"{self.api_base_url}/?{urlencode({"pathname": pathname})}"
        req = urllib.request.Request(
            url,
            data=data,
            method="PUT",
            headers=self._headers(
                {
                    "x-vercel-blob-access": "public",
                    "x-add-random-suffix": "0",
                    "x-allow-overwrite": "1",
                    "x-content-type": content_type,
                    "Content-Length": str(len(data)),
                }
            ),
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        return payload.get("pathname", pathname)

    def _open(self, name: str, mode: str = "rb"):
        with urllib.request.urlopen(self.url(name), timeout=30) as resp:
            return ContentFile(resp.read(), name=name)

    def delete(self, name: str) -> None:
        if not name:
            return
        body = json.dumps({"urls": [self.url(name)]}).encode("utf-8")
        req = urllib.request.Request(
            f"{self.api_base_url}/delete",
            data=body,
            method="POST",
            headers=self._headers(
                {
                    "Content-Type": "application/json",
                    "Content-Length": str(len(body)),
                }
            ),
        )
        try:
            with urllib.request.urlopen(req, timeout=15):
                pass
        except (urllib.error.URLError, TimeoutError):
            pass

    def exists(self, name: str) -> bool:
        return False

    def url(self, name: str) -> str:
        if name.startswith(("http://", "https://")):
            return name
        pathname = self._clean_pathname(name)
        return (
            f"https://{self.store_id.lower()}.public.blob.vercel-storage.com/"
            f"{quote(pathname, safe="/")}"
        )
