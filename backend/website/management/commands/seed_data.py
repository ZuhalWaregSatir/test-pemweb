from datetime import datetime
from io import BytesIO
from zoneinfo import ZoneInfo

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from website.models import Agenda, Berita, Layanan, Pengurus, Profil, TautanTerkait

WIB = ZoneInfo("Asia/Jakarta")


def make_editorial_image(
    filename: str,
    bg_hex: str,
    accent_hex: str,
    stripe_hex: str,
    variant: int = 0,
    size: tuple[int, int] = (1200, 720),
) -> ContentFile:
    """Membuat gambar ilustrasi geometris bersih untuk sampul awal seed_data."""
    img = Image.new("RGB", size, bg_hex)
    draw = ImageDraw.Draw(img)
    w, h = size

    # Panel geometris halus sebagai latar editorial (tanpa foto pasien/anak)
    if variant % 3 == 0:
        draw.rectangle([0, 0, int(w * 0.42), h], fill=accent_hex)
        draw.rectangle([int(w * 0.42), 0, int(w * 0.435), h], fill=stripe_hex)
        # Motif palang medis dan lingkaran arsitektural
        cx, cy = int(w * 0.72), int(h * 0.5)
        draw.ellipse([cx - 180, cy - 180, cx + 180, cy + 180], outline=stripe_hex, width=6)
        draw.rectangle([cx - 24, cy - 90, cx + 24, cy + 90], fill=accent_hex)
        draw.rectangle([cx - 90, cy - 24, cx + 90, cy + 24], fill=accent_hex)
    elif variant % 3 == 1:
        draw.rectangle([0, int(h * 0.72), w, h], fill=accent_hex)
        draw.rectangle([0, int(h * 0.70), w, int(h * 0.72)], fill=stripe_hex)
        for i in range(4):
            x0 = 100 + i * 260
            draw.rectangle([x0, 120, x0 + 180, 420], outline=stripe_hex, width=4)
            draw.rectangle([x0 + 24, 150, x0 + 156, 390], fill=accent_hex)
    else:
        draw.polygon([(0, 0), (int(w * 0.58), 0), (int(w * 0.44), h), (0, h)], fill=accent_hex)
        draw.line([(int(w * 0.58), 0), (int(w * 0.44), h)], fill=stripe_hex, width=10)
        cx, cy = int(w * 0.75), int(h * 0.48)
        for r in (190, 130, 70):
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=stripe_hex, width=5)

    buf = BytesIO()
    img.save(buf, format="PNG", optimize=True)
    return ContentFile(buf.getvalue(), name=filename)


class Command(BaseCommand):
    help = "Mengisi database dengan data riil RS PKU Muhammadiyah Surakarta beserta gambarnya."

    def handle(self, *args, **options):
        self.stdout.write("Memulai pengisian data riil RS PKU Muhammadiyah Surakarta...")

        profil, created = Profil.objects.update_or_create(
            pk=1,
            defaults={
                "nama": "RS PKU Muhammadiyah Surakarta",
                "nama_singkat": "RS PKU Solo",
                "jenis": Profil.JenisOrganisasi.AUM_KESEHATAN,
                "organisasi_induk": "Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta",
                "tagline": "Ikhlas, Ramah, Cekatan dalam Layanan Kesehatan Paripurna dan Islami",
                "tentang": (
                    "Rumah Sakit PKU Muhammadiyah Surakarta adalah rumah sakit nirlaba milik "
                    "Persyarikatan Muhammadiyah di bawah naungan Pimpinan Daerah Muhammadiyah (PDM) "
                    "Kota Surakarta. Berlokasi strategis di Jl. Ronggowarsito No. 130, Timuran, "
                    "Banjarsari, Surakarta, rumah sakit ini melayani masyarakat melalui pelayanan "
                    "kesehatan promotif, preventif, kuratif, dan rehabilitatif yang bernuansa Islami "
                    "serta telah terakreditasi Paripurna."
                ),
                "sejarah": (
                    "RS PKU Muhammadiyah Surakarta berawal pada tahun 1928 sebagai Balai Pengobatan "
                    "Mata Penolong Kesengsaraan Oemoem (BPMPKO) di Kampung Kauman, Surakarta, yang "
                    "membuka pelayanan awal berupa poliklinik mata dan THT. Pada tahun 1951 lembaga "
                    "ini berkembang menjadi Balai Pembina Kesejahteraan Oemat (PKOM), kemudian "
                    "berubah nama menjadi Pembina Kesejahteraan Umat (PKU). Izin resmi penyelenggaraan "
                    "Rumah Sakit PKU Muhammadiyah Surakarta diterbitkan oleh Departemen Kesehatan RI "
                    "pada 7 Februari 1986. Memasuki usia ke-99 tahun pada 2026, RS PKU Muhammadiyah "
                    "Surakarta terus memperluas fasilitas layanan spesialis, subspesialis, dan "
                    "transformasi layanan digital menuju SMART Hospital berkelas dunia."
                ),
                "visi": (
                    "Menjadi SMART Hospital Berkelas Dunia Berlayanan Kesehatan dan Pendidikan "
                    "Paripurna Islami."
                ),
                "misi": (
                    "Memberikan layanan promotif, preventif, kuratif, dan rehabilitatif yang "
                    "berkualitas, nyaman, aman, tenteram dalam perawatan, cepat, akurat, sempurna, "
                    "serta ramah dalam layanan Islami berbasis penerapan IPTEKDOKES.\n"
                    "Menyelenggarakan pendidikan, pelatihan, dan penelitian kesehatan yang berkualitas."
                ),
                "alamat": "Jl. Ronggowarsito No. 130, Timuran, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57131",
                "telepon": "(0271) 714578",
                "email": "admin@rspkusolo.com",
                "jam_layanan": (
                    "IGD (Instalasi Gawat Darurat): 24 Jam setiap hari\n"
                    "Layanan Umum Senin s.d. Jumat: 08.00 - 20.00 WIB\n"
                    "Sabtu & Minggu: 10.00 - 18.00 WIB"
                ),
                "angka_1_label": "Tahun Berdiri",
                "angka_1_nilai": "1928",
                "angka_2_label": "Kapasitas Rawat Inap",
                "angka_2_nilai": "353 Bed",
                "angka_3_label": "Unit Hemodialisa",
                "angka_3_nilai": "55 Bed",
            },
        )
        if not profil.gambar_utama:
            profil.gambar_utama.save(
                "hero-pku-surakarta.png",
                make_editorial_image(
                    "hero-pku-surakarta.png",
                    bg_hex="#F4F7F5",
                    accent_hex="#0F5132",
                    stripe_hex="#B48A3E",
                    variant=0,
                    size=(1440, 820),
                ),
                save=True,
            )
        self.stdout.write(
            self.style.SUCCESS(f"Profil {'dibuat' if created else 'diperbarui'}: {profil.nama}")
        )

        # Direksi periode 2025-2029 (sumber: rspkusolo.com & muhammadiyah.or.id)
        pengurus_data = [
            {
                "nama": "dr. Arief Budiman, M.Si.Med, Sp.B, M.H, M.A.R.S., FINACS",
                "jabatan": "Direktur",
                "periode": "2025-2029",
                "urutan": 1,
            },
            {
                "nama": "dr. Soffin Arfian, Sp.OG., MBA., FEGRF",
                "jabatan": "Wakil Direktur Pelayanan Medis, Pemasaran & Diklat",
                "periode": "2025-2029",
                "urutan": 2,
            },
            {
                "nama": "dr. Siti Wahyuningsih, M.Kes., M.H.",
                "jabatan": "Wakil Direktur Penunjang Medis, SDI & Hukum",
                "periode": "2025-2029",
                "urutan": 3,
            },
            {
                "nama": "Dwi Handoyo, S.Kep., Ns., MM",
                "jabatan": "Wakil Direktur Umum & Al Islam Kemuhammadiyahan",
                "periode": "2025-2029",
                "urutan": 4,
            },
            {
                "nama": "Eko Madyo Sutanto, SE., M.Si.",
                "jabatan": "Plt. Wakil Direktur Keuangan",
                "periode": "2025-2029",
                "urutan": 5,
            },
        ]
        for item in pengurus_data:
            Pengurus.objects.update_or_create(
                nama=item["nama"],
                defaults={
                    "jabatan": item["jabatan"],
                    "periode": item["periode"],
                    "urutan": item["urutan"],
                },
            )
        self.stdout.write(self.style.SUCCESS(f"Pengurus/Direksi tersimpan: {len(pengurus_data)}"))

        # Layanan medis riil dari rspkusolo.com
        layanan_data = [
            {
                "nama": "Instalasi Gawat Darurat (IGD) 24 Jam",
                "slug": "instalasi-gawat-darurat-24-jam",
                "ringkasan": (
                    "Penanganan kasus kegawatdaruratan medis yang siaga penuh 24 jam oleh tim "
                    "dokter jaga dan perawat terlatih."
                ),
                "deskripsi": (
                    "Instalasi Gawat Darurat (IGD) RS PKU Muhammadiyah Surakarta beroperasi selama "
                    "24 jam setiap hari untuk menangani pasien dengan kondisi gawat darurat secara "
                    "cepat, tepat, dan terpadu. Didukung oleh sistem triase medis, ruang resusitasi, "
                    "dukungan ambulans, serta kesiapan koordinasi langsung dengan unit ICU/ICVCU, "
                    "kamar operasi, dan penunjang diagnostik. Layanan darurat dapat dihubungi melalui "
                    "telepon resmi (0271) 714578."
                ),
                "urutan": 1,
                "colors": ("#EEF5F0", "#0F5132", "#C69749"),
            },
            {
                "nama": "Poliklinik Spesialis dan Subspesialis",
                "slug": "poliklinik-spesialis-dan-subspesialis",
                "ringkasan": (
                    "Layanan rawat jalan lengkap dari berbagai dokter spesialis dan subspesialis "
                    "dengan pendaftaran online terintegrasi."
                ),
                "deskripsi": (
                    "Poliklinik Rawat Jalan RS PKU Muhammadiyah Surakarta melayani konsultasi dan "
                    "pemeriksaan berbagai bidang spesialisasi, antara lain Penyakit Dalam, Kebidanan "
                    "dan Kandungan (Obgyn), Kesehatan Anak, Bedah (Umum, Onkologi, Digestif, "
                    "Orthopedi, Saraf, Plastik, Thoraks dan Kardiovaskuler), Jantung, Saraf, Mata, "
                    "THT, Kesehatan Jiwa, Dermatologi Venereologi dan Estetika, serta Gigi dan Mulut. "
                    "Pasien umum maupun peserta BPJS Kesehatan dapat memanfaatkan pendaftaran online "
                    "untuk mempermudah antrean."
                ),
                "urutan": 2,
                "colors": ("#F5F3EE", "#1B4332", "#B48A3E"),
            },
            {
                "nama": "Unit Hemodialisa (Ruang Singodimejo)",
                "slug": "unit-hemodialisa-singodimejo",
                "ringkasan": (
                    "Fasilitas layanan cuci darah dengan kapasitas hingga 55 tempat tidur yang "
                    "melayani pasien umum maupun BPJS."
                ),
                "deskripsi": (
                    "Unit Hemodialisa RS PKU Muhammadiyah Surakarta, termasuk Ruang Rawat Hemodialisa "
                    "Singodimejo, menyediakan layanan terapi pengganti ginjal bagi pasien gagal ginjal "
                    "kronis maupun akut. Dengan kapasitas hingga 55 tempat tidur, pengawasan dokter "
                    "dan perawat bersertifikat dialisis, serta fasilitas ruang tunggu yang nyaman, "
                    "unit ini melayani pasien pembiayaan mandiri, asuransi mitra, maupun jaminan BPJS "
                    "Kesehatan."
                ),
                "urutan": 3,
                "colors": ("#EDF3F6", "#164E63", "#B48A3E"),
            },
            {
                "nama": "Medical Check Up (MCU)",
                "slug": "medical-check-up-mcu",
                "ringkasan": (
                    "Paket pemeriksaan kesehatan berkala untuk perorangan, karyawan perusahaan, "
                    "calon jemaah, dan instansi."
                ),
                "deskripsi": (
                    "Layanan Medical Check Up (MCU) membantu deteksi dini kondisi kesehatan melalui "
                    "pemeriksaan laboratorium klinik, rekam jantung (EKG), Holter jantung, radiologi, "
                    "hingga konsultasi dokter spesialis. Tersedia berbagai pilihan paket pemeriksaan "
                    "yang dapat disesuaikan dengan kebutuhan individu, institusi pendidikan, maupun "
                    "mitra perusahaan."
                ),
                "urutan": 4,
                "colors": ("#F4F6F0", "#1E5631", "#A67C37"),
            },
            {
                "nama": "Rawat Inap dan Priority Floor",
                "slug": "rawat-inap-dan-priority-floor",
                "ringkasan": (
                    "Pilihan ruang perawatan mulai Kelas III hingga VVIP serta fasilitas Priority "
                    "Floor berkonsep fast track."
                ),
                "deskripsi": (
                    "RS PKU Muhammadiyah Surakarta menyediakan kapasitas sekitar 353 tempat tidur "
                    "rawat inap di berbagai bangsal seperti Ruang AR. Fahrudin (VVIP/VIP), Ruang "
                    "Hamka (Kelas I), Tanim, Mina, Arofah, Muzdalifah, Multazam, hingga unit "
                    "perawatan intensif (ICU, HCU, ICVCU). Pada 2026 rumah sakit juga meresmikan "
                    "Priority Floor berkonsep layanan fast track untuk meningkatkan kecepatan, "
                    "kenyamanan, dan privasi pasien."
                ),
                "urutan": 5,
                "colors": ("#F5F4F0", "#0D4A36", "#C08C3E"),
            },
            {
                "nama": "Kemoterapi, CT Scan Jantung, dan Home Care",
                "slug": "kemoterapi-ct-scan-jantung-home-care",
                "ringkasan": (
                    "Layanan penunjang medis khusus mencakup terapi onkologi, pencitraan jantung "
                    "mutakhir, persalinan ERACS, serta perawatan rumah."
                ),
                "deskripsi": (
                    "Guna memenuhi kebutuhan layanan medis lanjutan, RS PKU Muhammadiyah Surakarta "
                    "menghadirkan unit Kemoterapi terpadu, pemeriksaan CT Scan Jantung, paket "
                    "persalinan normal maupun operasi sesar dengan metode ERACS untuk pemulihan lebih "
                    "cepat, serta layanan Home Care bagi pasien yang membutuhkan perawatan lanjutan "
                    "di rumah oleh tenaga medis profesional."
                ),
                "urutan": 6,
                "colors": ("#EFF4F2", "#14532D", "#B48A3E"),
            },
        ]
        for idx, item in enumerate(layanan_data):
            layanan, _ = Layanan.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "nama": item["nama"],
                    "ringkasan": item["ringkasan"],
                    "deskripsi": item["deskripsi"],
                    "urutan": item["urutan"],
                },
            )
            if not layanan.gambar:
                bg, acc, stripe = item["colors"]
                fname = f"layanan-{item['slug']}.png"
                layanan.gambar.save(
                    fname,
                    make_editorial_image(fname, bg, acc, stripe, variant=idx),
                    save=True,
                )
        self.stdout.write(self.style.SUCCESS(f"Layanan tersimpan: {len(layanan_data)}"))

        # 9 berita riil terbit (2 halaman pada pagination 6/halaman) + 1 draf
        berita_data = [
            {
                "judul": "Semarak Fun Walk Milad ke-99 RS PKU Muhammadiyah Surakarta Diikuti 1.600 Peserta",
                "slug": "semarak-fun-walk-milad-ke-99-rs-pku-muhammadiyah-surakarta",
                "ringkasan": (
                    "Ribuan civitas hospitalia dan masyarakat menyemarakkan jalan sehat Milad ke-99 "
                    "di kawasan Car Free Day Jalan Slamet Riyadi Surakarta."
                ),
                "isi": (
                    "RS PKU Muhammadiyah Surakarta menggelar kegiatan Fun Walk pada Ahad, 6 Desember "
                    "2026 dalam rangka menyemarakkan Milad ke-99 rumah sakit sekaligus Milad ke-114 "
                    "Muhammadiyah. Kegiatan bertema 'Satu Langkah, Satu Semangat, dan Satu Tujuan' "
                    "ini diikuti sekitar 1.600 peserta yang terdiri atas jajaran direksi, dokter, "
                    "karyawan beserta keluarga, pimpinan Muhammadiyah Kota Surakarta, dan masyarakat "
                    "umum.\n\n"
                    "Rute jalan sehat menyusuri kawasan Car Free Day (CFD) Jalan Slamet Riyadi dan "
                    "dimeriahkan parade unit layanan serta peragaan kesiapsiagaan dari tim IGD dan "
                    "Hospital Disaster Plan (HDP). Acara ini menjadi wujud kebersamaan sekaligus "
                    "kampanye pola hidup sehat bagi warga Kota Surakarta."
                ),
                "tanggal_terbit": datetime(2026, 12, 6, 14, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Resepsi Milad ke-99 dan Pengajian Hari Bermuhammadiyah Dihadiri Ribuan Jemaah",
                "slug": "resepsi-milad-ke-99-dan-pengajian-hari-bermuhammadiyah",
                "ringkasan": (
                    "Taman Parkir RS PKU Muhammadiyah Surakarta dipadati jemaah dalam Resepsi Milad "
                    "ke-99 yang diisi tausiyah bersama Ustadz Irfan Rizki Haas."
                ),
                "isi": (
                    "Rangkaian puncak Milad ke-99 RS PKU Muhammadiyah Surakarta diselenggarakan "
                    "melalui Pengajian Hari Bermuhammadiyah dan Resepsi Milad pada Ahad, 29 November "
                    "2026 di Taman Parkir RS PKU Muhammadiyah Surakarta. Mengusung semangat tema "
                    "Milad ke-114 Muhammadiyah 'Bersama Satukan Bangsa', kegiatan ini dihadiri ribuan "
                    "jemaah, pimpinan persyarikatan, dan civitas hospitalia.\n\n"
                    "Pengajian menghadirkan penceramah Ustadz Irfan Rizki Haas yang mengajak seluruh "
                    "elemen umat memperkuat solidaritas sosial dan pelayanan kesehatan yang "
                    "berkemajuan bagi masyarakat."
                ),
                "tanggal_terbit": datetime(2026, 11, 29, 15, 30, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Rangkaian Milad ke-99 Diisi Donor Darah, Bakti Sosial, dan Apresiasi bagi Pasien",
                "slug": "rangkaian-milad-ke-99-donor-darah-dan-bakti-sosial",
                "ringkasan": (
                    "Memperingati hari jadinya yang ke-99, RS PKU Muhammadiyah Surakarta mengadakan "
                    "aksi donor darah, edukasi kesehatan, dan pembagian suvenir bagi pasien."
                ),
                "isi": (
                    "Sejak pertengahan November 2026, RS PKU Muhammadiyah Surakarta mengawali "
                    "peringatan Milad ke-99 melalui serangkaian aksi kepedulian sosial. Kegiatan "
                    "mencakup pembagian suvenir kepada pasien dan pengunjung, aksi donor darah yang "
                    "diikuti puluhan partisipan internal, edukasi kesehatan, serta bakti sosial bagi "
                    "warga di lingkungan sekitar rumah sakit.\n\n"
                    "Program ini menegaskan peran RS PKU Muhammadiyah Surakarta sebagai amal usaha "
                    "kesehatan Muhammadiyah yang tidak hanya fokus pada layanan klinis, tetapi juga "
                    "hadir langsung memberi manfaat sosial bagi masyarakat."
                ),
                "tanggal_terbit": datetime(2026, 11, 18, 11, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "RS PKU Muhammadiyah Surakarta Raih Penghargaan Nasional Perhumasri Award 2026",
                "slug": "rs-pku-muhammadiyah-surakarta-raih-perhumasri-award-2026",
                "ringkasan": (
                    "Program kehumasan berbasis komunitas pasien mengantarkan RS PKU Solo meraih "
                    "predikat The Best Hospital Public Relations di Jakarta."
                ),
                "isi": (
                    "RS PKU Muhammadiyah Surakarta meraih penghargaan tingkat nasional Perhumasri "
                    "Award 2026 dalam kategori The Best Hospital Public Relations yang diselenggarakan "
                    "oleh Perhimpunan Humas Rumah Sakit Indonesia (PERHUMASRI) di Jakarta pada "
                    "15 Oktober 2026.\n\n"
                    "Penghargaan tersebut diraih berkat konsistensi program kehumasan rumah sakit "
                    "yang melibatkan komunitas pasien secara aktif melalui edukasi kesehatan, senam "
                    "bersama komunitas, serta komunikasi layanan yang transparan dan humanis."
                ),
                "tanggal_terbit": datetime(2026, 10, 15, 16, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Peresmian Priority Floor untuk Layanan Kesehatan Fast Track yang Nyaman",
                "slug": "peresmian-priority-floor-layanan-fast-track",
                "ringkasan": (
                    "Fasilitas baru Priority Floor hadir pada 2026 guna meningkatkan kecepatan, "
                    "kenyamanan, dan privasi pelayanan pasien."
                ),
                "isi": (
                    "Sebagai bagian dari peningkatan mutu layanan sepanjang tahun 2026, RS PKU "
                    "Muhammadiyah Surakarta meresmikan fasilitas Priority Floor. Ruang layanan ini "
                    "dirancang dengan konsep fast track yang mengutamakan efisiensi alur pemeriksaan, "
                    "kenyamanan ruang tunggu, serta privasi bagi pasien.\n\n"
                    "Kehadiran Priority Floor melengkapi berbagai fasilitas rawat jalan dan rawat "
                    "inap yang terus diperbarui guna mewujudkan visi RS PKU Muhammadiyah Surakarta "
                    "sebagai SMART Hospital berkelas dunia."
                ),
                "tanggal_terbit": datetime(2026, 8, 20, 10, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Perkuat Kolaborasi Bersama Kader Posyandu Soroti Kesehatan Mental Ibu Hamil",
                "slug": "kolaborasi-kader-posyandu-kesehatan-mental-ibu-hamil",
                "ringkasan": (
                    "RS PKU Muhammadiyah Surakarta bersinergi dengan kader posyandu mengedukasi "
                    "pentingnya pendampingan kesehatan fisik dan mental ibu hamil."
                ),
                "isi": (
                    "RS PKU Muhammadiyah Surakarta terus memperkuat kolaborasi promotif dan preventif "
                    "bersama kader posyandu di Kota Surakarta. Dalam kegiatan edukasi kesehatan "
                    "masyarakat, tim medis menyoroti pentingnya perhatian terhadap kesehatan mental "
                    "ibu hamil di samping pemeriksaan kehamilan rutin.\n\n"
                    "Selain edukasi bersama kader, RS PKU Muhammadiyah Surakarta juga menyediakan "
                    "layanan penunjang kehamilan seperti kelas Prenatal Yoga dan konsultasi dokter "
                    "spesialis kebidanan untuk mendukung persalinan yang aman."
                ),
                "tanggal_terbit": datetime(2026, 6, 12, 9, 30, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Penguatan Struktur Direksi 2025-2029 dengan Pelantikan Wakil Direktur Pelayanan Medis",
                "slug": "penguatan-struktur-direksi-pelantikan-wakil-direktur-pelayanan-medis",
                "ringkasan": (
                    "Struktur direksi diperkuat menjadi empat wakil direktur dengan dilantiknya "
                    "dr. Soffin Arfian, Sp.OG., MBA., FEGRF pada 9 Februari 2026."
                ),
                "isi": (
                    "RS PKU Muhammadiyah Surakarta melakukan penguatan struktur organisasi direksi "
                    "periode 2025-2029 pada 9 Februari 2026. Struktur direksi yang sebelumnya terdiri "
                    "atas tiga wakil direktur diperluas menjadi empat wakil direktur guna mengoptimalkan "
                    "tata kelola pelayanan medis, pemasaran, pendidikan dan pelatihan, serta penunjang "
                    "medis.\n\n"
                    "Dalam pelantikan tersebut, dr. Soffin Arfian, Sp.OG., MBA., FEGRF resmi mengemban "
                    "amanah sebagai Wakil Direktur Pelayanan Medis, Pemasaran & Diklat mendampingi "
                    "Direktur dr. Arief Budiman, M.Si.Med, Sp.B, M.H, M.A.R.S., FINACS."
                ),
                "tanggal_terbit": datetime(2026, 2, 9, 13, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Loyalty and Harmony Awards 2025 pada Resepsi Milad ke-98 RS PKU Muhammadiyah Surakarta",
                "slug": "loyalty-and-harmony-awards-2025-milad-ke-98",
                "ringkasan": (
                    "Manajemen menyerahkan penghargaan kepada 10 mitra strategis kesehatan dan "
                    "apresiasi masa bakti 25 tahun karyawan."
                ),
                "isi": (
                    "Dalam rangkaian Resepsi Milad ke-98 RS PKU Muhammadiyah Surakarta dan Milad "
                    "ke-113 Muhammadiyah pada November 2025 di Taman Parkir Timur rumah sakit, "
                    "manajemen menganugerahkan Loyalty and Harmony Awards 2025 kepada 10 mitra "
                    "strategis.\n\n"
                    "Penerima penghargaan meliputi BPJS Kesehatan Cabang Surakarta sebagai Mitra "
                    "Transformasi Layanan Terunggul, PT Asuransi Jiwa Inhealth Indonesia Solo, PT "
                    "KAI Daop 6 Yogyakarta, PT AdMedika, jejaring FKTP Puskesmas Kratonan Surakarta, "
                    "serta mitra lembaga pendidikan. Pada momen yang sama diserahkan pula penghargaan "
                    "masa kerja 25 tahun bagi karyawan internal."
                ),
                "tanggal_terbit": datetime(2025, 11, 22, 14, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "RS PKU Muhammadiyah Surakarta Raih Sertifikat Bintang 5 Transformasi Digital BPJS Kesehatan",
                "slug": "sertifikat-bintang-5-transformasi-digital-bpjs-kesehatan",
                "ringkasan": (
                    "Menjadi rumah sakit pertama di Jawa Tengah dan DIY serta ketiga secara nasional "
                    "yang meraih predikat Bintang 5 digitalisasi layanan BPJS Kesehatan."
                ),
                "isi": (
                    "Pada 21 Januari 2025, RS PKU Muhammadiyah Surakarta resmi menerima Sertifikat "
                    "Penghargaan Bintang 5 dalam Transformasi Digital dari BPJS Kesehatan. Pencapaian "
                    "ini menempatkan RS PKU Muhammadiyah Surakarta sebagai rumah sakit pertama di "
                    "wilayah Jawa Tengah dan DIY sekaligus ketiga secara nasional yang meraih predikat "
                    "tersebut.\n\n"
                    "Transformasi digital meliputi integrasi antrean daring, rekam medis elektronik, "
                    "serta transparansi informasi ketersediaan tempat tidur agar pasien memperoleh "
                    "layanan lebih cepat dan tertib."
                ),
                "tanggal_terbit": datetime(2025, 1, 21, 10, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.TERBIT,
            },
            {
                "judul": "Rencana Kegiatan Edukasi Komunitas Pasien Triwulan I 2027",
                "slug": "draf-rencana-kegiatan-edukasi-komunitas-pasien-2027",
                "ringkasan": (
                    "Draf internal rancangan jadwal penyuluhan dan senam komunitas pasien untuk "
                    "awal tahun 2027 (belum diterbitkan untuk publik)."
                ),
                "isi": (
                    "Naskah draf internal ini disiapkan sebagai contoh pengelolaan berita berstatus "
                    "draf pada dashboard pengurus. Konten berstatus draf hanya dapat diakses melalui "
                    "endpoint kelola staf dan tidak muncul pada daftar berita publik."
                ),
                "tanggal_terbit": datetime(2026, 12, 15, 9, 0, tzinfo=WIB),
                "status": Berita.StatusTerbit.DRAF,
            },
        ]

        palettes = [
            ("#EEF5F0", "#0F5132", "#C69749"),
            ("#F5F3EE", "#1B4332", "#B48A3E"),
            ("#EDF3F6", "#164E63", "#C08C3E"),
            ("#F3F5F0", "#14532D", "#B48A3E"),
        ]
        for idx, item in enumerate(berita_data):
            berita, _ = Berita.objects.update_or_create(
                slug=item["slug"],
                defaults={
                    "judul": item["judul"],
                    "ringkasan": item["ringkasan"],
                    "isi": item["isi"],
                    "tanggal_terbit": item["tanggal_terbit"],
                    "status": item["status"],
                },
            )
            if not berita.gambar_sampul:
                bg, acc, stripe = palettes[idx % len(palettes)]
                fname = f"berita-{idx + 1}.png"
                berita.gambar_sampul.save(
                    fname,
                    make_editorial_image(fname, bg, acc, stripe, variant=idx),
                    save=True,
                )
        self.stdout.write(self.style.SUCCESS(f"Berita tersimpan: {len(berita_data)}"))

        # Agenda (terpisah akan datang dan sudah terlaksana)
        agenda_data = [
            {
                "nama_kegiatan": "Penyesuaian Jadwal Pelayanan Poli Rehabilitasi Medik",
                "waktu_mulai": datetime(2026, 12, 30, 8, 0, tzinfo=WIB),
                "tempat": "Poliklinik Rehabilitasi Medik RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Informasi resmi libur pelayanan Poli Rehabilitasi Medik (dr. Annisa "
                    "Susilowati, Sp.K.F.R) pada 30 Desember 2026 s.d. 5 Januari 2027 sesuai "
                    "pengumuman jadwal di rspkusolo.com. Layanan IGD tetap beroperasi 24 jam."
                ),
            },
            {
                "nama_kegiatan": "Penyesuaian Jadwal Poliklinik Spesialis THT Akhir dan Awal Tahun",
                "waktu_mulai": datetime(2026, 12, 31, 8, 0, tzinfo=WIB),
                "tempat": "Poliklinik THT RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Informasi resmi libur sebagian pelayanan Poliklinik Spesialis THT pada "
                    "31 Desember 2026 s.d. 4 Januari 2027. Pasien dianjurkan memeriksa jadwal "
                    "dokter di rspkusolo.com atau menghubungi (0271) 714578 sebelum berkunjung."
                ),
            },
            {
                "nama_kegiatan": "Penyesuaian Jadwal Poliklinik Saraf (Neurologi) Januari 2027",
                "waktu_mulai": datetime(2027, 1, 11, 8, 0, tzinfo=WIB),
                "tempat": "Poliklinik Saraf RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Informasi resmi libur sebagian pelayanan Poliklinik Saraf (Neurologi) "
                    "pada 11 s.d. 16 Januari 2027 dan 22 s.d. 23 Januari 2027. Peserta BPJS "
                    "dapat memantau jadwal pendaftaran melalui aplikasi Mobile JKN."
                ),
            },
            {
                "nama_kegiatan": "Penyesuaian Jadwal Pelayanan Poliklinik Reguler Anak",
                "waktu_mulai": datetime(2026, 12, 18, 8, 0, tzinfo=WIB),
                "tempat": "Poliklinik Anak RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Informasi resmi penyesuaian jadwal pelayanan poliklinik reguler anak pada "
                    "18 Desember 2026. Pasien dianjurkan memeriksa jadwal dokter melalui saluran "
                    "resmi rumah sakit sebelum berkunjung."
                ),
            },
            {
                "nama_kegiatan": "Pemberitahuan Libur Pelayanan Poliklinik Eksekutif Anak",
                "waktu_mulai": datetime(2026, 12, 19, 8, 0, tzinfo=WIB),
                "tempat": "Poliklinik Eksekutif RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Pelayanan Poliklinik Eksekutif Anak dijadwalkan libur pada Sabtu, 19 Desember "
                    "2026 sesuai pengumuman resmi jadwal poliklinik bulan Desember 2026. Layanan "
                    "IGD tetap beroperasi 24 jam."
                ),
            },
            {
                "nama_kegiatan": "Layanan Pendaftaran Medical Check Up (MCU) Akhir Tahun",
                "waktu_mulai": datetime(2026, 12, 28, 8, 0, tzinfo=WIB),
                "tempat": "Unit Medical Check Up, Jl. Ronggowarsito No. 130 Surakarta",
                "keterangan": (
                    "Pelayanan pemeriksaan kesehatan berkala (MCU) bagi masyarakat umum dan mitra "
                    "instansi pada hari kerja Senin s.d. Jumat pukul 08.00 - 20.00 WIB."
                ),
            },
            {
                "nama_kegiatan": "Fun Walk Milad ke-99 RS PKU Muhammadiyah Surakarta",
                "waktu_mulai": datetime(2026, 12, 6, 6, 0, tzinfo=WIB),
                "tempat": "Kawasan Car Free Day (CFD) Jl. Slamet Riyadi, Surakarta",
                "keterangan": (
                    "Jalan sehat bertema 'Satu Langkah, Satu Semangat, dan Satu Tujuan' yang "
                    "diikuti sekitar 1.600 peserta dari civitas hospitalia, pimpinan Muhammadiyah, "
                    "dan masyarakat."
                ),
            },
            {
                "nama_kegiatan": "Pengajian Hari Bermuhammadiyah dan Resepsi Milad ke-99",
                "waktu_mulai": datetime(2026, 11, 29, 7, 30, tzinfo=WIB),
                "tempat": "Taman Parkir RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Resepsi Milad ke-99 RS PKU Muhammadiyah Surakarta dan Milad ke-114 "
                    "Muhammadiyah bertema 'Bersama Satukan Bangsa' bersama Ustadz Irfan Rizki Haas."
                ),
            },
            {
                "nama_kegiatan": "Pelantikan Wakil Direktur Pelayanan Medis, Pemasaran & Diklat",
                "waktu_mulai": datetime(2026, 2, 9, 9, 0, tzinfo=WIB),
                "tempat": "Aula RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Pelantikan dr. Soffin Arfian, Sp.OG., MBA., FEGRF dalam penguatan struktur "
                    "organisasi direksi masa bakti 2025-2029."
                ),
            },
            {
                "nama_kegiatan": "Resepsi Milad ke-98 dan Loyalty and Harmony Awards 2025",
                "waktu_mulai": datetime(2025, 11, 22, 8, 0, tzinfo=WIB),
                "tempat": "Taman Parkir Timur RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Pemberian penghargaan kepada 10 mitra strategis layanan kesehatan dan "
                    "penghargaan masa kerja 25 tahun karyawan."
                ),
            },
            {
                "nama_kegiatan": "Pelantikan Jajaran Direksi Periode 2025-2029",
                "waktu_mulai": datetime(2025, 6, 30, 9, 0, tzinfo=WIB),
                "tempat": "Aula RS PKU Muhammadiyah Surakarta",
                "keterangan": (
                    "Pelantikan dr. Arief Budiman sebagai Direktur RS PKU Muhammadiyah Surakarta "
                    "periode 2025-2029 oleh Ketua PDM Kota Surakarta."
                ),
            },
        ]
        for item in agenda_data:
            Agenda.objects.update_or_create(
                nama_kegiatan=item["nama_kegiatan"],
                waktu_mulai=item["waktu_mulai"],
                defaults={
                    "tempat": item["tempat"],
                    "keterangan": item["keterangan"],
                },
            )
        self.stdout.write(self.style.SUCCESS(f"Agenda tersimpan: {len(agenda_data)}"))

        # Tautan terkait resmi (PP Muhammadiyah, PDM Kota Surakarta, RS PKU Solo)
        tautan_data = [
            {
                "nama": "Pimpinan Pusat Muhammadiyah",
                "url": "https://muhammadiyah.or.id",
                "urutan": 1,
            },
            {
                "nama": "PDM Kota Surakarta (Muhammadiyah Solo)",
                "url": "https://muhammadiyahsolo.com",
                "urutan": 2,
            },
            {
                "nama": "Situs Resmi RS PKU Muhammadiyah Surakarta",
                "url": "https://rspkusolo.com",
                "urutan": 3,
            },
            {
                "nama": "MPKU Pimpinan Pusat Muhammadiyah",
                "url": "https://mpku.muhammadiyah.or.id",
                "urutan": 4,
            },
        ]
        for item in tautan_data:
            TautanTerkait.objects.update_or_create(
                url=item["url"],
                defaults={
                    "nama": item["nama"],
                    "urutan": item["urutan"],
                },
            )
        self.stdout.write(self.style.SUCCESS(f"Tautan terkait tersimpan: {len(tautan_data)}"))
        self.stdout.write(self.style.SUCCESS("Selesai mengisi data riil RS PKU Muhammadiyah Surakarta."))
