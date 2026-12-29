FROM python:3.13-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_LINK_MODE=copy \
    PORT=8000

COPY --from=ghcr.io/astral-sh/uv:latest /uv /uvx /bin/

WORKDIR /app

# Instal dependensi Python secara terpisah agar cache layer Docker optimal
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
ENV UV_NO_SYNC=1

# Salin kode aplikasi
COPY . .

# Pastikan line ending entrypoint berformat LF dan dapat dieksekusi
RUN sed -i 's/\r$//' /app/entrypoint.sh && chmod +x /app/entrypoint.sh

# Siapkan folder staticfiles dan media serta kumpulkan file statis admin untuk WhiteNoise
RUN mkdir -p /app/media /app/staticfiles \
    && uv run python manage.py collectstatic --noinput

# Jalankan sebagai user non-root
RUN adduser --disabled-password --gecos "" appuser \
    && chown -R appuser:appuser /app

USER appuser

EXPOSE 8000

ENTRYPOINT ["/app/entrypoint.sh"]
