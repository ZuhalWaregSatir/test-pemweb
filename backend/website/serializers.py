from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.SerializerMethodField()
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "angka_penting",
            "diperbarui_pada",
        ]

    def get_misi_list(self, obj: Profil) -> list[str]:
        return obj.misi_list

    def get_angka_penting(self, obj: Profil) -> list[dict[str, str]]:
        return [
            {"label": obj.angka_1_label, "nilai": obj.angka_1_nilai},
            {"label": obj.angka_2_label, "nilai": obj.angka_2_nilai},
            {"label": obj.angka_3_label, "nilai": obj.angka_3_nilai},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaPublicSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]


class BeritaKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
            "dibuat_pada",
            "diperbarui_pada",
        ]
        read_only_fields = ["id", "slug", "dibuat_pada", "diperbarui_pada"]

    def validate_judul(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned

    def validate(self, attrs):
        status_val = attrs.get("status", getattr(self.instance, "status", Berita.StatusTerbit.DRAF))
        ringkasan = attrs.get("ringkasan", getattr(self.instance, "ringkasan", ""))
        isi = attrs.get("isi", getattr(self.instance, "isi", ""))

        if status_val == Berita.StatusTerbit.TERBIT:
            if len(ringkasan.strip()) < 15:
                raise serializers.ValidationError(
                    {"ringkasan": "Ringkasan berita terbit minimal 15 karakter."}
                )
            if len(isi.strip()) < 30:
                raise serializers.ValidationError(
                    {"isi": "Isi berita terbit minimal 30 karakter."}
                )
        return attrs


class AgendaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Agenda
        fields = ["id", "nama_kegiatan", "waktu_mulai", "tempat", "keterangan"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]


class PesanMasukCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
        read_only_fields = ["id", "waktu_kirim"]

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Nama minimal terdiri dari 3 karakter.")
        return cleaned

    def validate_subjek(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Subjek pesan minimal terdiri dari 5 karakter.")
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi pesan minimal terdiri dari 20 karakter.")
        return cleaned


class PesanMasukKelolaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "email": self.user.email,
            "is_staff": self.user.is_staff,
        }
        return data
