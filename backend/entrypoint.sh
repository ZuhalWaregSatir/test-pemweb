#!/bin/sh
set -e

uv run --no-sync python manage.py migrate --noinput
exec uv run --no-sync gunicorn config.wsgi:application \
  --bind "0.0.0.0:${PORT:-8000}" \
  --workers "${GUNICORN_WORKERS:-2}" \
  --timeout 120
