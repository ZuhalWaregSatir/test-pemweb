import os
from pathlib import Path

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_wsgi_application()


def _ensure_demo_staff_user() -> None:
    demo_user = os.environ.get("DEMO_STAFF_USERNAME", "").strip()
    demo_pass = os.environ.get("DEMO_STAFF_PASSWORD", "").strip()
    if not (demo_user and demo_pass):
        return

    from django.contrib.auth import get_user_model

    user_model = get_user_model()
    user, created = user_model.objects.get_or_create(
        username=demo_user,
        defaults={"is_staff": True, "is_superuser": True},
    )
    if created or not user.is_staff:
        user.is_staff = True
        user.is_superuser = True
        user.set_password(demo_pass)
        user.save()


def _bootstrap_vercel_if_needed() -> None:
    """Inisialisasi database awal di Vercel secara idempoten (PostgreSQL maupun mode demo SQLite)."""
    if not os.environ.get("VERCEL"):
        return

    has_postgres = bool(
        os.environ.get("DATABASE_URL", "").strip()
        or os.environ.get("POSTGRES_URL", "").strip()
    )
    marker = Path("/tmp/.pku_prod_bootstrapped" if has_postgres else "/tmp/.pku_demo_bootstrapped")
    if marker.exists():
        return

    from django.core.management import call_command
    from django.db import connection

    if not has_postgres:
        Path("/tmp/media").mkdir(parents=True, exist_ok=True)
        call_command("migrate", interactive=False, verbosity=0)
        call_command("seed_data", verbosity=0)
        _ensure_demo_staff_user()
        marker.write_text("ok", encoding="utf-8")
        return

    tables = connection.introspection.table_names()
    needs_migrate = "website_profil" not in tables
    if needs_migrate:
        call_command("migrate", interactive=False, verbosity=0)

    from website.models import Profil

    if needs_migrate or not Profil.objects.exists():
        call_command("seed_data", verbosity=0)
        _ensure_demo_staff_user()

    marker.write_text("ok", encoding="utf-8")


_bootstrap_vercel_if_needed()
