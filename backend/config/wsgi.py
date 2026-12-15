import os
from pathlib import Path

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_wsgi_application()


def _bootstrap_vercel_demo_if_needed() -> None:
    """Inisialisasi SQLite dan data riil di /tmp saat berjalan di Vercel tanpa DATABASE_URL."""
    if not os.environ.get("VERCEL") or os.environ.get("DATABASE_URL", "").strip():
        return

    marker = Path("/tmp/.pku_demo_bootstrapped")
    if marker.exists():
        return

    from django.contrib.auth import get_user_model
    from django.core.management import call_command

    Path("/tmp/media").mkdir(parents=True, exist_ok=True)
    call_command("migrate", interactive=False, verbosity=0)
    call_command("seed_data", verbosity=0)

    demo_user = os.environ.get("DEMO_STAFF_USERNAME", "").strip()
    demo_pass = os.environ.get("DEMO_STAFF_PASSWORD", "").strip()
    if demo_user and demo_pass:
        user_model = get_user_model()
        user, _ = user_model.objects.get_or_create(
            username=demo_user,
            defaults={"is_staff": True, "is_superuser": True},
        )
        user.is_staff = True
        user.is_superuser = True
        user.set_password(demo_pass)
        user.save()

    marker.write_text("ok", encoding="utf-8")


_bootstrap_vercel_demo_if_needed()
