# Website Profil RS PKU Muhammadiyah Surakarta (DRF + Vite React)

Proyek Tugas 2 Mata Kuliah **Pemrograman Web berbasis Framework (TIF1336)**. Website ini dibangun dengan arsitektur terpisah: backend **Django 6 + Django REST Framework (DRF)** dan frontend **Vite + React + TypeScript**.

> **Catatan:** Website ini dibuat untuk tugas kuliah Pemrograman Web berbasis Framework, bukan website resmi RS PKU Muhammadiyah Surakarta.

## Identitas Kelompok

| Nama Mahasiswa | NIM | Kelas | Kontribusi |
|---|---|---|---|
| Zuhaily Rizqi A | L200240009 | TIF1336 | Backend Django + DRF, frontend Vite + React, Docker, deployment Vercel, konfigurasi domain & DNS |
| Syahreno BW | L200240069 | TIF1336 | Pengumpulan dan verifikasi data riil RS PKU Solo, pengujian fitur, dokumentasi, video demo & presentasi |

## Objek PRM/AUM yang Dipilih

- **Nama:** RS PKU Muhammadiyah Surakarta
- **Jenis:** AUM Kesehatan
- **Wilayah:** Jl. Ronggowarsito No. 130, Timuran, Kec. Banjarsari, Kota Surakarta, Jawa Tengah 57131
- **Organisasi Induk:** Pimpinan Daerah Muhammadiyah (PDM) Kota Surakarta
- **Izin Pengurus:** Seluruh data yang ditampilkan bersumber dari informasi publik resmi (website resmi, portal Muhammadiyah, dan media massa) tanpa memuat data pribadi pasien atau foto wajah anak/pengunjung.

### Tabel Sumber Data Riil

| Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil, visi, misi, moto (*Ikhlas, Ramah, Cekatan*), alamat, telepon, email, jam layanan | https://rspkusolo.com/ | 15 Desember 2026 |
| Sejarah berdiri (1928 BPMPKO Kauman, 1951 PKOM, izin RS 7 Februari 1986) | https://rspkusolo.com/ & arsip profil RS PKU Surakarta | 15 Desember 2026 |
| Kapasitas 353 tempat tidur & Akreditasi Paripurna KARS | Profil fasilitas RS PKU Muhammadiyah Surakarta (`rspkusolo.com` / sistem informasi layanan RS) | 15 Desember 2026 |
| Unit Hemodialisa Ruang Singodimejo (kapasitas 55 tempat tidur), IGD 24 Jam, Poliklinik Spesialis, MCU, Rawat Inap, Kemoterapi, CT Scan Jantung, Home Care | https://rspkusolo.com/ | 15 Desember 2026 |
| Susunan Direksi periode 2025-2029 (pelantikan 30 Juni 2025 & pembaruan struktur 9 Februari 2026) | https://rspkusolo.com/ & https://muhammadiyah.or.id/ | 15 Desember 2026 |
| Berita Fun Walk Milad ke-99 (6 Desember 2026, ~1.600 peserta) | https://rspkusolo.com/ & https://muhammadiyahsolo.com/ | 15 Desember 2026 |
| Berita Resepsi Milad ke-99 & Pengajian Hari Bermuhammadiyah (29 November 2026) | https://suaramuhammadiyah.id/ & https://muhammadiyahsolo.com/ | 15 Desember 2026 |
| Berita Bakti Sosial & Donor Darah Milad ke-99 (November 2026) | https://muhammadiyahsolo.com/ & https://espos.id/ | 15 Desember 2026 |
| Berita Penghargaan Perhumasri Award 2026 (15 Oktober 2026) | https://rspkusolo.com/ & https://tribunnews.com/ | 15 Desember 2026 |
| Berita Peresmian Priority Floor (2026) & Kolaborasi Posyandu Kesehatan Mental Ibu Hamil | https://rspkusolo.com/ | 15 Desember 2026 |
| Berita Loyalty and Harmony Awards 2025 (Milad ke-98, November 2025) | https://rspkusolo.com/ & https://rri.co.id/ | 15 Desember 2026 |
| Berita Sertifikat Bintang 5 Transformasi Digital BPJS Kesehatan (21 Januari 2025) | https://rspkusolo.com/ & https://tribunnews.com/ | 15 Desember 2026 |
| Agenda penyesuaian jadwal Poliklinik Anak & Poliklinik Eksekutif Anak (18-19 Desember 2026) | https://rspkusolo.com/ | 15 Desember 2026 |
| Agenda penyesuaian jadwal Poliklinik Rehabilitasi Medik, THT, dan Saraf (30 Desember 2026 s.d. Januari 2027) | https://rspkusolo.com/ | 29 Desember 2026 |
| Logo Muhammadiyah (`Muhammadiyah.svg`) | https://commons.wikimedia.org/wiki/File:Muhammadiyah.svg (K. H. Siradj Dahlan, vektor oleh Hibensis, lisensi CC BY-SA 4.0) | 15 Desember 2026 |

**Kode yang dipakai ulang dari Tugas 1:** Tidak ada. Seluruh kode backend dan frontend dibangun baru pada repositori ini.

## Arsitektur Sistem

```mermaid
flowchart LR
    B["Browser Pengunjung / Pengurus"] --> FE["Frontend Vite + React (Vercel · https://profilpkusolo.my.id)"]
    FE -->|HTTPS JSON + JWT Bearer| API["Backend Django + DRF (Vercel · https://api.profilpkusolo.my.id)"]
    API --> DB["PostgreSQL 17 (Supabase · ap-southeast-1)"]
    API --> BLOB["Object Storage (Vercel Blob sin1 / S3 compatible)"]
```

## Struktur Repositori

```text
.
├── .github/workflows/ci.yml   # GitHub Actions: test backend + build frontend
├── backend/                   # Django 6 + DRF 3.18 + uv + Gunicorn + WhiteNoise
│   ├── config/                # Konfigurasi proyek Django (settings, urls, wsgi)
│   ├── website/               # Model, serializer, ViewSet, permission, throttling, admin, tests, seed_data
│   ├── .env.example
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/                  # Vite + React + TypeScript + React Router
│   ├── public/muhammadiyah.svg
│   ├── src/
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vercel.json
│   └── package-lock.json
├── DESIGN.md                  # Arah visual, token warna, tipografi, dan alasan desain
├── compose.yaml               # Orkestrasi PostgreSQL 17 + API + Frontend Nginx
└── README.md
```

## Cara Menjalankan di Laptop (Pengembangan Lokal)

### 1. Backend (Django + DRF dengan `uv`)

```bash
cd backend
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver 8000
```

Backend tersedia di:
- REST API: `http://localhost:8000/api/`
- Dokumentasi Swagger UI: `http://localhost:8000/api/docs/`
- OpenAPI Schema: `http://localhost:8000/api/schema/`
- Panel Admin Django: `http://localhost:8000/admin/`

Menjalankan seluruh pengujian otomatis backend:

```bash
cd backend
uv run python manage.py test -v 2
```

### 2. Frontend (Vite + React)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend berjalan di `http://localhost:3000`.

## Cara Menjalankan dengan Docker

Pastikan Docker Desktop / Docker Engine berjalan, lalu jalankan dari direktori root repositori:

```bash
docker compose up --build
```

Pada terminal terpisah (setelah service `api` aktif), isi data riil dan buat akun pengurus staf:

```bash
docker compose exec api uv run python manage.py seed_data
docker compose exec api uv run python manage.py createsuperuser
```

Akses layanan Docker:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000/api/`
- Swagger UI: `http://localhost:8000/api/docs/`
- Django Admin: `http://localhost:8000/admin/`

Database PostgreSQL (`postgres_data`) dan unggahan gambar (`media_data`) disimpan pada *named volume* Docker sehingga tetap bertahan setelah `docker compose down` lalu `docker compose up`.

## Konfigurasi Environment Variable

Seluruh variabel rahasia **tidak** di-commit ke repositori. Rujuk template lengkap pada:
- [`backend/.env.example`](backend/.env.example): `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CORS_ALLOWED_ORIGINS`, `DATABASE_URL`, serta variabel object storage permanen (`BLOB_READ_WRITE_TOKEN` untuk Vercel Blob atau `AWS_STORAGE_BUCKET_NAME`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_ENDPOINT_URL`, `AWS_S3_REGION_NAME`, `AWS_S3_CUSTOM_DOMAIN` untuk S3).
- [`frontend/.env.example`](frontend/.env.example): `VITE_API_URL`.

## Autentikasi & Penyimpanan Token

- Autentikasi menggunakan JWT (`djangorestframework-simplejwt`) melalui `POST /api/auth/token/` dan `POST /api/auth/token/refresh/`.
- Token dikirimkan pada header HTTP `Authorization: Bearer <access_token>` (bukan cookie) agar bekerja lintas domain antara frontend dan backend.
- **Tempat penyimpanan di browser:** token `access` dan `refresh` disimpan di `sessionStorage`. Pilihan ini dipilih dibanding `localStorage` karena sesi otomatis berakhir ketika tab/jendela browser ditutup, namun tetap bertahan saat halaman `/kelola` di-refresh.
- **Risiko keamanan:** karena dapat diakses JavaScript, `sessionStorage` tetap rentan terhadap serangan XSS (*Cross-Site Scripting*) jika ada skrip berbahaya yang disuntikkan ke halaman. Mitigasi yang diterapkan: React melakukan *escaping* output HTML secara bawaan (tanpa `dangerouslySetInnerHTML`), masa berlaku access token dibatasi 1 jam, dan `CORS_ALLOWED_ORIGINS` dikunci ketat hanya pada domain frontend resmi.
- **Saat token kedaluwarsa:** apabila permintaan terautentikasi menerima status `401 Unauthorized`, klien otomatis mencoba memperbarui *access token* menggunakan `POST /api/auth/token/refresh/`. Jika *refresh token* juga kedaluwarsa atau tidak valid, sesi dihapus dari `sessionStorage` dan pengguna diarahkan kembali ke halaman `/masuk`.

## Deployment, Platform & Domain Produksi

- **Frontend:** https://profilpkusolo.my.id — di-host di **Vercel** (*project* `pku-solo-web`, root `frontend/`). **Alasan:** mendukung SPA Vite + TypeScript secara bawaan melalui `vercel.json` rewrite, build otomatis saat push ke GitHub, CDN global, dan HTTPS otomatis.
- **Backend API:** https://api.profilpkusolo.my.id/api/ — di-host di **Vercel** (*project* `pku-solo-api`, root `backend/`). **Alasan:** integrasi monorepo langsung dengan GitHub tanpa cold-sleep panjang, sertifikat HTTPS otomatis pada subdomain `api.profilpkusolo.my.id`, dan dukungan WhiteNoise untuk Django Admin.
- **Swagger UI:** https://api.profilpkusolo.my.id/api/docs/
- **Panel Admin Django:** https://api.profilpkusolo.my.id/admin/
- **Database Produksi:** **Supabase PostgreSQL 17** (region `ap-southeast-1` Singapore). **Alasan:** database PostgreSQL terkelola dengan latensi rendah dari Indonesia, terpisah dari serverless API sehingga data tetap persisten saat redeploy, dan menyediakan dashboard SQL/Table Editor untuk memantau pesan kontak dan berita.
- **Media Storage Permanen:** **Vercel Blob** (store `pku-solo-media`, region `sin1` Singapore, akses publik) melalui `website.storage.VercelBlobStorage` — mendukung pula fallback object storage S3 (`django-storages[s3]` untuk Supabase Storage / Cloudflare R2). **Alasan:** gambar unggahan berita dari dashboard `/kelola` tersimpan permanen di object storage CDN dan tidak hilang setelah redeploy.

### Informasi Domain & Record DNS

- **Registrar:** IDCloudHost (PT Cloud Hosting Indonesia)
- **Domain:** `profilpkusolo.my.id` (aktif 29 Desember 2026 s.d. 29 Desember 2027)
- **Nameserver (DNSCloud.ID):** `mega.ns.dnscloud.id`, `nadia.ns.dnscloud.id`

| Tipe | Nama / Host | Nilai / Target | TTL | Proxy | Keterangan |
|---|---|---|---|---|---|
| `A` | `@` | `216.198.79.1` | 15 mnt | DNS saja (OFF) | Frontend Vite + React di Vercel (`profilpkusolo.my.id`) |
| `CNAME` | `api` | `324a4dac19ab466e.vercel-dns-017.com` | 1 jam | DNS saja (OFF) | Subdomain Backend API Django + DRF di Vercel (`api.profilpkusolo.my.id`) |

## Akun Demo Pengurus

Akun demo staf untuk pengujian dashboard `/kelola` dikirim secara terpisah melalui Google Classroom dan **tidak** disimpan di dalam repositori ini.
