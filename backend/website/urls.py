from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AgendaPublicViewSet,
    BeritaPublicViewSet,
    CustomTokenObtainPairView,
    HealthCheckView,
    KelolaBeritaViewSet,
    KelolaPesanViewSet,
    LayananPublicViewSet,
    PengurusPublicViewSet,
    PesanPublicViewSet,
    ProfilPublicView,
    StaffMeView,
    TautanPublicViewSet,
)

router = DefaultRouter()
router.register("pengurus", PengurusPublicViewSet, basename="pengurus")
router.register("layanan", LayananPublicViewSet, basename="layanan")
router.register("berita", BeritaPublicViewSet, basename="berita")
router.register("agenda", AgendaPublicViewSet, basename="agenda")
router.register("tautan", TautanPublicViewSet, basename="tautan")
router.register("pesan", PesanPublicViewSet, basename="pesan")
router.register("kelola/berita", KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = [
    path("health/", HealthCheckView.as_view(), name="api-health"),
    path("profil/", ProfilPublicView.as_view(), name="api-profil"),
    path("auth/token/", CustomTokenObtainPairView.as_view(), name="token-obtain-pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("auth/me/", StaffMeView.as_view(), name="auth-me"),
    path("", include(router.urls)),
]
