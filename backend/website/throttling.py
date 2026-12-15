from rest_framework.throttling import AnonRateThrottle


class PesanKontakThrottle(AnonRateThrottle):
    """Membatasi pengiriman pesan kontak publik per alamat IP."""

    scope = "pesan_kontak"
