from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, mixins, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait
from .pagination import BeritaPagination
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaKelolaSerializer,
    BeritaPublicSerializer,
    CustomTokenObtainPairSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukCreateSerializer,
    PesanMasukKelolaSerializer,
    ProfilSerializer,
    TautanTerkaitSerializer,
)
from .throttling import PesanKontakThrottle


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: dict})
    def get(self, request):
        return Response({"status": "ok"})


class ProfilPublicView(APIView):
    """Mengembalikan profil organisasi sebagai satu objek JSON (bukan daftar)."""

    permission_classes = [AllowAny]

    @extend_schema(responses={200: ProfilSerializer, 404: dict})
    def get(self, request):
        profil = Profil.objects.first()
        if not profil:
            return Response(
                {"detail": "Data profil organisasi belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusPublicViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananPublicViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaPublicViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaPublicSerializer
    permission_classes = [AllowAny]
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi", "ringkasan"]
    lookup_field = "slug"

    def get_queryset(self):
        return Berita.objects.terbit()


class AgendaPublicViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="waktu",
                type=str,
                location=OpenApiParameter.QUERY,
                description="Filter waktu agenda: 'akan-datang' atau 'selesai'.",
                required=False,
                enum=["akan-datang", "selesai"],
            )
        ]
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    def get_queryset(self):
        now = timezone.now()
        waktu = self.request.query_params.get("waktu", "").strip().lower()
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return Agenda.objects.all().order_by("waktu_mulai", "id")


class TautanPublicViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanPublicViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanKontakThrottle]


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class StaffMeView(APIView):
    permission_classes = [IsAuthenticated, IsStaffUser]

    @extend_schema(responses={200: dict})
    def get(self, request):
        user = request.user
        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "is_staff": user.is_staff,
            }
        )


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = BeritaKelolaSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim", "-id")
    serializer_class = PesanMasukKelolaSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    http_method_names = ["get", "patch", "head", "options"]
