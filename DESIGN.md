# Design Direction: Website Profil RS PKU Muhammadiyah Surakarta

## Design Read
Reading this as: public healthcare institutional website and staff content dashboard for patients, families, and hospital staff of RS PKU Muhammadiyah Surakarta, in a warm Muhammadiyah medical-editorial style, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`.

## Brand Identity & Personality
- **Organisasi:** RS PKU Muhammadiyah Surakarta (AUM Kesehatan di bawah PDM Kota Surakarta, berdiri sejak 1928).
- **Karakter visual:** Tenang, terpercaya, hangat, dan berwibawa seperti publikasi medis serta institusi kesehatan Muhammadiyah yang hampir berusia satu abad.
- **Motif identitas:** Garis tipis aksen emas (`1.5px`) sebagai penanda struktural tajuk, perpaduan permukaan kertas klinik hangat (`#F7F6F1`) dengan pita hijau zamrud dalam (`#0B2E1E`), dan monogram inisial tipografis untuk jajaran direksi.

## Dials
- **ENERGY:** 2 (Balanced: hadir dengan wibawa dan kontras jelas, tidak dingin seperti template kosong dan tidak berlebihan seperti situs promo).
- **RHYTHM:** 2 (Consistent with deliberate breaks: setiap bagian memakai komposisi yang mengikuti isi, mulai dari split hero asimetris, layanan unggulan bertingkat, daftar berita editorial, hingga pita agenda berlatar gelap).
- **MOTION:** 1 (Hover states and crisp focus transitions only; tanpa animasi scroll yang mengganggu keterbacaan pasien atau staf).

## Color Palette (2 Core + 1 Accent + Warm Neutrals)
- **Canvas & Surfaces (Warm Clinical Neutrals):**
  - `--bg-canvas`: `#F7F6F1` (kertas klinik hangat agar nyaman dibaca lama dibanding putih datar)
  - `--bg-surface`: `#FFFFFF` (permukaan konten utama dan formulir)
  - `--bg-muted`: `#EFECE3` (pita pemisah lembut antar bagian)
  - `--border-subtle`: `#DDD7C8` (garis struktural halus)
  - `--text-primary`: `#16231D` (teks utama, rasio kontras > 14:1)
  - `--text-secondary`: `#43544B` (teks sekunder, rasio kontras > 7.5:1)
- **Core Color 1 (Muhammadiyah Emerald):**
  - `--brand-primary`: `#0F5132` (identitas hijau persyarikatan Muhammadiyah, kontras teks putih 9.3:1)
  - `--brand-primary-hover`: `#0B3D26`
  - `--brand-soft`: `#E4F0E9` (latar penanda aktif / status terbit)
- **Core Color 2 (Deep Institutional Forest):**
  - `--brand-ink`: `#0B2E1E` (pita agenda beranda dan footer untuk jangkar kontras tinggi)
- **Accent Color (Heritage Brass Gold, used sparingly):**
  - `--accent-gold`: `#7E5918` (teks aksen di latar terang, kontras > 6.2:1)
  - `--accent-gold-line`: `#C89B4B` (garis struktural dan penanda di latar gelap, kontras > 6.6:1)

## Typography
- **Display / Headings:** `Fraunces` (serif editorial dengan kehangatan optis untuk menegaskan tradisi layanan kesehatan sejak 1928).
- **Body / Interface:** `Plus Jakarta Sans` (sans-serif humanis dengan keterbacaan tinggi untuk bahasa Indonesia, tabel dashboard, formulir, dan angka tabular).

## Visual Assets Confirmed
- **Logo:** `Muhammadiyah.svg` resmi dari Wikimedia Commons tanpa diubah, dilengkapi atribusi wajib di footer.
- **Direksi:** Avatar monogram inisial tipografis (serta mendukung unggah foto resmi melalui Django Admin).
- **Hero, Layanan, Berita:** Ilustrasi geometris medis bawaan `seed_data` (aman dari privasi pasien/anak dan hak cipta), dapat diganti gambar unggahan staf melalui dashboard `/kelola`.

## Written Reasons for Major Decisions (R-31)
- **Color:** Hijau zamrud `#0F5132` dan emas `#C89B4B` merujuk identitas Muhammadiyah, dipadukan latar `#F7F6F1` agar hangat dan memenuhi kontras WCAG AA di seluruh elemen.
- **Layout:** Komposisi berbeda tiap bagian (split hero, kartu layanan unggulan asimetris, berita editorial, dan pita agenda gelap) agar alur informasi rumah sakit mudah dipindai tanpa ritme seragam.
- **Typography:** Pasangan serif `Fraunces` dan sans `Plus Jakarta Sans` membedakan tajuk institusional dari teks operasional tanpa memakai font bawaan generik.
- **Spacing:** Ruang kosong dipakai sebagai pemisah struktural antarkonten (`64px-96px` antar bagian, `24px-32px` internal kartu) untuk menjaga fokus satu titik per layar.
- **Cards & Elevation:** Kartu memakai garis tipis `--border-subtle` dengan bayangan minimal hanya pada interaksi hover dan modal agar halaman tidak terasa mengambang.
- **Icons & Graphics:** Hanya ikon SVG fungsional minimalis (navigasi, telepon, kalender, pencarian) dan ilustrasi geometris medis tanpa foto pasien atau ikon dekoratif generik.
