import tempfile
from datetime import timedelta
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from website.models import Agenda, Berita, Layanan, Pengurus, PesanMasuk, Profil, TautanTerkait

User = get_user_model()


def build_test_image(name: str = "sampul-test.png") -> SimpleUploadedFile:
    buf = BytesIO()
    img = Image.new("RGB", (320, 200), "#0F5132")
    img.save(buf, format="PNG")
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/png")


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class WebsiteAPITestCase(APITestCase):
    def setUp(self):
        cache.clear()
        self.profil = Profil.objects.create(
            nama="RS PKU Muhammadiyah Surakarta",
            nama_singkat="RS PKU Solo",
            jenis=Profil.JenisOrganisasi.AUM_KESEHATAN,
            organisasi_induk="PDM Kota Surakarta",
            tagline="Ikhlas, Ramah, Cekatan",
            tentang="Rumah sakit milik Persyarikatan Muhammadiyah di Surakarta.",
            sejarah="Berawal tahun 1928 sebagai Balai Pengobatan Mata PKO Kauman.",
            visi="Menjadi SMART Hospital berkelas dunia.",
            misi="Memberikan layanan kesehatan paripurna.\nMenyelenggarakan pendidikan berkualitas.",
            alamat="Jl. Ronggowarsito No. 130, Surakarta",
            telepon="(0271) 714578",
            email="admin@rspkusolo.com",
            jam_layanan="IGD 24 Jam",
            gambar_utama=build_test_image("hero.png"),
            angka_1_label="Tahun Berdiri",
            angka_1_nilai="1928",
            angka_2_label="Kapasitas Rawat Inap",
            angka_2_nilai="353 Bed",
            angka_3_label="Unit Hemodialisa",
            angka_3_nilai="55 Bed",
        )
        self.pengurus = Pengurus.objects.create(
            nama="dr. Arief Budiman",
            jabatan="Direktur",
            periode="2025-2029",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Instalasi Gawat Darurat 24 Jam",
            ringkasan="Layanan kegawatdaruratan 24 jam.",
            deskripsi="Penanganan darurat medis sepanjang hari.",
            urutan=1,
        )
        now = timezone.now()
        self.berita_terbit = Berita.objects.create(
            judul="RS PKU Solo Raih Perhumasri Award 2026",
            ringkasan="Penghargaan tingkat nasional kehumasan rumah sakit berbasis komunitas.",
            isi="RS PKU Muhammadiyah Surakarta berhasil meraih penghargaan Perhumasri Award 2026.",
            tanggal_terbit=now - timedelta(days=2),
            status=Berita.StatusTerbit.TERBIT,
            gambar_sampul=build_test_image("berita.png"),
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Draf Internal",
            ringkasan="Ringkasan draf internal.",
            isi="Isi draf internal belum boleh tayang publik.",
            tanggal_terbit=now - timedelta(days=1),
            status=Berita.StatusTerbit.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            ringkasan="Ringkasan berita terjadwal masa depan.",
            isi="Isi berita yang baru akan tayang di masa depan.",
            tanggal_terbit=now + timedelta(days=5),
            status=Berita.StatusTerbit.TERBIT,
        )
        self.agenda_mendatang = Agenda.objects.create(
            nama_kegiatan="Layanan MCU Akhir Tahun",
            waktu_mulai=now + timedelta(days=4),
            tempat="Unit MCU RS PKU Solo",
            keterangan="Pelayanan pemeriksaan kesehatan berkala.",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Fun Walk Milad ke-99",
            waktu_mulai=now - timedelta(days=4),
            tempat="Jl. Slamet Riyadi Surakarta",
            keterangan="Jalan sehat bersama civitas hospitalia.",
        )
        self.tautan = TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id",
            urutan=1,
        )

        self.staff_user = User.objects.create_user(
            username="staf_pku",
            email="staf@rspkusolo.com",
            password="PasswordKuat123!",
            is_staff=True,
        )
        self.regular_user = User.objects.create_user(
            username="warga_biasa",
            email="warga@example.com",
            password="PasswordKuat123!",
            is_staff=False,
        )

    def _get_token(self, username: str, password: str) -> str:
        res = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        return res.data["access"]

    def test_semua_endpoint_publik_merespons_200_dan_url_gambar_absolut(self):
        endpoints = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            f"/api/berita/{self.berita_terbit.slug}/",
            "/api/agenda/?waktu=akan-datang",
            "/api/agenda/?waktu=selesai",
            "/api/tautan/",
            "/api/schema/",
            "/api/docs/",
        ]
        for url in endpoints:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_200_OK, msg=f"Gagal di {url}")

        profil_res = self.client.get("/api/profil/")
        self.assertIsInstance(profil_res.data, dict)
        self.assertTrue(profil_res.data["gambar_utama"].startswith("http://"))

    def test_berita_draf_dan_masa_depan_tidak_muncul_di_list_dan_detail_404(self):
        list_res = self.client.get("/api/berita/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in list_res.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        draf_detail = self.client.get(f"/api/berita/{self.berita_draf.slug}/")
        self.assertEqual(draf_detail.status_code, status.HTTP_404_NOT_FOUND)

        future_detail = self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/")
        self.assertEqual(future_detail.status_code, status.HTTP_404_NOT_FOUND)

    def test_pagination_6_per_halaman_dan_pencarian_berita(self):
        now = timezone.now()
        for i in range(7):
            Berita.objects.create(
                judul=f"Edukasi Kesehatan Publik Seri {i}",
                ringkasan="Ringkasan edukasi kesehatan masyarakat Surakarta.",
                isi="Isi lengkap kegiatan edukasi kesehatan rumah sakit bagi masyarakat.",
                tanggal_terbit=now - timedelta(days=10 + i),
                status=Berita.StatusTerbit.TERBIT,
            )

        page1 = self.client.get("/api/berita/?page=1")
        self.assertEqual(page1.status_code, status.HTTP_200_OK)
        self.assertEqual(page1.data["count"], 8)
        self.assertEqual(len(page1.data["results"]), 6)

        page2 = self.client.get("/api/berita/?page=2")
        self.assertEqual(page2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page2.data["results"]), 2)

        search_res = self.client.get("/api/berita/?search=Perhumasri")
        self.assertEqual(search_res.status_code, status.HTTP_200_OK)
        self.assertEqual(search_res.data["count"], 1)

    def test_filter_waktu_agenda_akan_datang_dan_selesai(self):
        upcoming = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual(upcoming.status_code, status.HTTP_200_OK)
        self.assertEqual(len(upcoming.data), 1)
        self.assertEqual(upcoming.data[0]["nama_kegiatan"], self.agenda_mendatang.nama_kegiatan)

        past = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(past.status_code, status.HTTP_200_OK)
        self.assertEqual(len(past.data), 1)
        self.assertEqual(past.data[0]["nama_kegiatan"], self.agenda_selesai.nama_kegiatan)

    def test_post_pesan_valid_201_dan_tersimpan(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@example.com",
            "subjek": "Jadwal Poliklinik Jantung",
            "pesan": "Mohon informasi jadwal pendaftaran poliklinik jantung untuk hari Kamis pagi.",
        }
        res = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)
        self.assertFalse(PesanMasuk.objects.first().sudah_dibaca)

    def test_post_pesan_tidak_valid_400_dengan_error_per_field(self):
        payload = {
            "nama": "A",
            "email": "bukan-email",
            "subjek": "Hi",
            "pesan": "Terlalu pendek",
        }
        res = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("nama", res.data)
        self.assertIn("email", res.data)
        self.assertIn("subjek", res.data)
        self.assertIn("pesan", res.data)

    def test_kelola_berita_tanpa_token_401(self):
        res_list = self.client.get("/api/kelola/berita/")
        self.assertEqual(res_list.status_code, status.HTTP_401_UNAUTHORIZED)

        res_create = self.client.post(
            "/api/kelola/berita/",
            {"judul": "Tanpa Login", "ringkasan": "Ringkasan", "isi": "Isi", "status": "draf"},
        )
        self.assertEqual(res_create.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_kelola_berita_staf_201_dan_non_staf_403(self):
        non_staff_token = self._get_token("warga_biasa", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {non_staff_token}")
        res_forbidden = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Dari Non Staf",
                "ringkasan": "Ringkasan cukup panjang untuk validasi.",
                "isi": "Isi berita cukup panjang untuk lolos validasi minimal tiga puluh karakter.",
                "status": "draf",
            },
            format="json",
        )
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        staff_token = self._get_token("staf_pku", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")
        res_created = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Layanan Baru Klinik Gigi RS PKU Solo",
                "ringkasan": "Penambahan jadwal layanan klinik gigi sore hari untuk pasien umum.",
                "isi": "RS PKU Muhammadiyah Surakarta membuka tambahan sesi layanan klinik gigi pada sore hari.",
                "status": "terbit",
                "gambar_sampul": build_test_image("upload-baru.png"),
            },
            format="multipart",
        )
        self.assertEqual(res_created.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res_created.data["gambar_sampul"].startswith("http://"))

    def test_slug_otomatis_tetap_unik_saat_judul_sama(self):
        b1 = Berita.objects.create(
            judul="Judul Berita Sama Persis",
            ringkasan="Ringkasan berita pertama.",
            isi="Isi berita pertama yang cukup panjang untuk pengujian.",
            status=Berita.StatusTerbit.DRAF,
        )
        b2 = Berita.objects.create(
            judul="Judul Berita Sama Persis",
            ringkasan="Ringkasan berita kedua.",
            isi="Isi berita kedua yang cukup panjang untuk pengujian.",
            status=Berita.StatusTerbit.DRAF,
        )
        self.assertNotEqual(b1.slug, b2.slug)
        self.assertTrue(b2.slug.startswith(b1.slug))

    def test_kelola_pesan_hanya_bisa_tandai_dibaca_tidak_bisa_ubah_isi_atau_buat(self):
        pesan = PesanMasuk.objects.create(
            nama="Siti Rahmawati",
            email="siti@example.com",
            subjek="Tanya Layanan Hemodialisa",
            pesan="Apakah layanan hemodialisa RS PKU Solo menerima rujukan BPJS kesehatan?",
        )
        staff_token = self._get_token("staf_pku", "PasswordKuat123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")

        res_post = self.client.post(
            "/api/kelola/pesan/",
            {"nama": "X", "email": "x@example.com", "subjek": "Subjek", "pesan": "Isi panjang"},
            format="json",
        )
        self.assertEqual(res_post.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        res_patch = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/",
            {"sudah_dibaca": True, "pesan": "Diubah paksa"},
            format="json",
        )
        self.assertEqual(res_patch.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
        self.assertNotEqual(pesan.pesan, "Diubah paksa")

    def test_seed_data_command_berhasil_pada_database_kosong(self):
        Profil.objects.all().delete()
        Pengurus.objects.all().delete()
        Layanan.objects.all().delete()
        Berita.objects.all().delete()
        Agenda.objects.all().delete()
        TautanTerkait.objects.all().delete()

        call_command("seed_data")

        self.assertEqual(Profil.objects.count(), 1)
        self.assertGreaterEqual(Pengurus.objects.count(), 5)
        self.assertGreaterEqual(Layanan.objects.count(), 6)
        self.assertGreaterEqual(Berita.objects.terbit().count(), 9)
        self.assertGreaterEqual(Agenda.objects.count(), 11)
        self.assertGreaterEqual(TautanTerkait.objects.count(), 4)


class VercelBlobStorageTestCase(APITestCase):
    def test_vercel_blob_storage_upload_url_dan_delete(self):
        import json
        from unittest.mock import MagicMock, patch

        from website.storage import VercelBlobStorage

        storage = VercelBlobStorage(
            token="vercel_blob_rw_TestStore123456_secretTokenValue",
            location="media",
        )
        fake_response = MagicMock()
        fake_response.read.return_value = json.dumps(
            {
                "pathname": "media/profil/hero.png",
                "url": "https://teststore123456.public.blob.vercel-storage.com/media/profil/hero.png",
            }
        ).encode("utf-8")
        fake_response.__enter__.return_value = fake_response
        fake_response.__exit__.return_value = False

        with patch("website.storage.urllib.request.urlopen", return_value=fake_response) as mock_open:
            saved_name = storage._save("profil/hero.png", build_test_image("hero.png"))
            self.assertEqual(saved_name, "media/profil/hero.png")
            self.assertEqual(
                storage.url(saved_name),
                "https://teststore123456.public.blob.vercel-storage.com/media/profil/hero.png",
            )
            req = mock_open.call_args[0][0]
            self.assertEqual(req.get_method(), "PUT")
            self.assertEqual(req.get_header("X-vercel-blob-access"), "public")

            storage.delete(saved_name)
            del_req = mock_open.call_args[0][0]
            self.assertEqual(del_req.get_method(), "POST")
            self.assertTrue(del_req.full_url.endswith("/delete"))
