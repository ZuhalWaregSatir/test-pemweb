from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(instance, value: str, slug_field_name: str = "slug") -> str:
    base_slug = slugify(value) or "item"
    max_length = instance._meta.get_field(slug_field_name).max_length
    base_slug = base_slug[: max_length - 10].rstrip("-")
    slug = base_slug
    model_class = instance.__class__
    counter = 2

    while model_class.objects.filter(**{slug_field_name: slug}).exclude(pk=instance.pk).exists():
        suffix = f"-{counter}"
        slug = f"{base_slug[: max_length - len(suffix)]}{suffix}"
        counter += 1

    return slug


class Profil(models.Model):
    class JenisOrganisasi(models.TextChoices):
        PRM = "PRM", "PRM (Pimpinan Ranting Muhammadiyah)"
        AUM_PENDIDIKAN = "AUM pendidikan", "AUM Pendidikan"
        AUM_KESEHATAN = "AUM kesehatan", "AUM Kesehatan"
        AUM_SOSIAL = "AUM sosial", "AUM Sosial"
        AUM_EKONOMI = "AUM ekonomi", "AUM Ekonomi"
        AUM_LAINNYA = "AUM lainnya", "AUM Lainnya"

    nama = models.CharField("Nama organisasi", max_length=200)
    nama_singkat = models.CharField("Nama singkat", max_length=80)
    jenis = models.CharField(
        "Jenis organisasi",
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.AUM_KESEHATAN,
    )
    organisasi_induk = models.CharField("Organisasi induk", max_length=200)
    tagline = models.CharField("Tagline / moto", max_length=255)
    tentang = models.TextField("Tentang organisasi")
    sejarah = models.TextField("Sejarah singkat")
    visi = models.TextField("Visi")
    misi = models.TextField("Misi (satu poin per baris)")
    alamat = models.TextField("Alamat sekretariat / kantor")
    telepon = models.CharField("Telepon resmi", max_length=60)
    email = models.EmailField("Email resmi")
    jam_layanan = models.TextField("Jam layanan", blank=True)
    gambar_utama = models.ImageField(
        "Gambar utama (hero)",
        upload_to="profil/",
        blank=True,
        null=True,
    )

    angka_1_label = models.CharField("Label angka penting 1", max_length=100)
    angka_1_nilai = models.CharField("Nilai angka penting 1", max_length=60)
    angka_2_label = models.CharField("Label angka penting 2", max_length=100)
    angka_2_nilai = models.CharField("Nilai angka penting 2", max_length=60)
    angka_3_label = models.CharField("Label angka penting 3", max_length=100)
    angka_3_nilai = models.CharField("Nilai angka penting 3", max_length=60)

    diperbarui_pada = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya boleh ada satu data Profil organisasi.")

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    @property
    def misi_list(self) -> list[str]:
        return [baris.strip() for baris in self.misi.splitlines() if baris.strip()]

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField("Nama lengkap", max_length=200)
    jabatan = models.CharField("Jabatan", max_length=200)
    periode = models.CharField("Periode masa bakti", max_length=50)
    foto = models.ImageField("Foto resmi", upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField("Urutan tampil", default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Pengurus / Direksi"
        verbose_name_plural = "Daftar Pengurus / Direksi"

    def __str__(self) -> str:
        return f"{self.nama} ({self.jabatan})"


class Layanan(models.Model):
    nama = models.CharField("Nama layanan / program", max_length=200)
    slug = models.SlugField("Slug", max_length=220, unique=True, blank=True)
    ringkasan = models.TextField("Ringkasan singkat")
    deskripsi = models.TextField("Deskripsi lengkap")
    gambar = models.ImageField("Gambar layanan", upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField("Urutan tampil", default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Daftar Layanan / Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        return self.filter(
            status=Berita.StatusTerbit.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        ).order_by("-tanggal_terbit", "-id")


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def terbit(self):
        return self.get_queryset().terbit()


class Berita(models.Model):
    class StatusTerbit(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField("Judul berita", max_length=250)
    slug = models.SlugField("Slug", max_length=260, unique=True, blank=True)
    ringkasan = models.TextField("Ringkasan")
    isi = models.TextField("Isi berita")
    gambar_sampul = models.ImageField(
        "Gambar sampul",
        upload_to="berita/",
        blank=True,
        null=True,
    )
    tanggal_terbit = models.DateTimeField("Tanggal terbit", default=timezone.now)
    status = models.CharField(
        "Status terbit",
        max_length=10,
        choices=StatusTerbit.choices,
        default=StatusTerbit.DRAF,
    )
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    objects = BeritaManager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "Berita"
        verbose_name_plural = "Daftar Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.judul


class Agenda(models.Model):
    nama_kegiatan = models.CharField("Nama kegiatan", max_length=250)
    waktu_mulai = models.DateTimeField("Waktu mulai")
    tempat = models.CharField("Tempat", max_length=250)
    keterangan = models.TextField("Keterangan")

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = "Agenda"
        verbose_name_plural = "Daftar Agenda"

    def __str__(self) -> str:
        return f"{self.nama_kegiatan} ({self.waktu_mulai:%d %b %Y})"


class PesanMasuk(models.Model):
    nama = models.CharField("Nama pengirim", max_length=150)
    email = models.EmailField("Email pengirim")
    subjek = models.CharField("Subjek", max_length=200)
    pesan = models.TextField("Isi pesan")
    waktu_kirim = models.DateTimeField("Waktu kirim", auto_now_add=True)
    sudah_dibaca = models.BooleanField("Sudah dibaca", default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Daftar Pesan Masuk"

    def __str__(self) -> str:
        return f"{self.subjek} dari {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField("Nama tautan", max_length=150)
    url = models.URLField("URL")
    urutan = models.PositiveIntegerField("Urutan tampil", default=1)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Daftar Tautan Terkait"

    def __str__(self) -> str:
        return self.nama
