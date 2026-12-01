# Kapao City — Digital Guestbook (Final Web Application)

Aplikasi buku tamu digital & showcase fotografi **Kapao City** yang dibangun menggunakan **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, **Drizzle ORM**, **Neon PostgreSQL**, **Cloudinary**, dan sistem animasi **GSAP + ScrollTrigger + SplitType + Lenis + Motion**.

## Fitur Utama

### Publik (`/`)
- **Material Design 3 × Liquid Glass × Warm Green** dengan dukungan **Dark Mode & Light Mode** bebas FOUC (`localStorage` + `prefers-color-scheme`).
- **Hero Photo Showcase** multi-slide dengan transisi halus, fallback otomatis, dan animasi tipografi perkata (`SplitType` + `GSAP`).
- **About & Editorial Photo Gallery** dengan Lightbox interaktif dan navigasi keyboard.
- **Digital Guestbook Form** tanpa perlu akun:
  - Pengambilan **Lokasi GPS Aktual** langsung melalui Browser Geolocation API (tanpa fallback IP).
  - Pengambilan **Foto Pengunjung** melalui kamera langsung (`getUserMedia` dengan tombol ganti kamera depan/belakang) atau unggah file (`JPG`, `PNG`, `WebP`) dengan validasi MIME byte-level di server.
  - Pilihan **Alasan Kunjungan** & **Sumber Informasi** dinamis dari database (termasuk input spesifik untuk opsi *Lainnya*).
  - Ringkasan data & persetujuan privasi, pencegahan *double-submit*, dan *success receipt*.

### Administrator (`/admin/*`)
- Autentikasi sesi tertutup berbasis `HttpOnly` JWT cookie (`jose`) + `bcryptjs` + RBAC (`super_admin` & `admin`) + rate limiting.
- **Dashboard Overview (`/admin/dashboard`)**: KPI total/harian/mingguan/bulanan, grafik tren 14 hari, distribusi alasan kunjungan & sumber informasi, serta aktivitas terbaru.
- **Manajemen Pengunjung (`/admin/visitors` & `/admin/visitors/[id]`)**: Pagination server-side, pencarian nama, filter tanggal/alasan/sumber, ekspor CSV (`/api/admin/export`), pratinjau foto privat melalui endpoint terproteksi (`/api/admin/visitors/[id]/photo`), tautan koordinat Google Maps & OpenStreetMap, serta edit/hapus rekaman.
- **Manajemen Galeri (`/admin/gallery`)**: Unggah gambar ke Cloudinary atau gunakan URL/aset lokal, atur urutan tampil, toggle Hero Showcase & visibilitas.
- **Manajemen Konten (`/admin/content`)**: Ubah seluruh teks landing page secara langsung dari dashboard.
- **Pengaturan & Taksonomi (`/admin/settings`)**: Konfigurasi tema default, batas ukuran foto, kebijakan retensi, serta kelola kategori alasan kunjungan dan sumber informasi.
- **Manajemen Admin & Audit Log (`/admin/users`)**: Kelola akun pengelola dan pantau log aktivitas sensitif.

## Cara Menjalankan Secara Lokal

1. **Install dependency**
   ```bash
   npm install
   ```

2. **Siapkan environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Isi `DATABASE_URL` (Neon PostgreSQL), `AUTH_SECRET` (minimal 32 karakter acak), `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`, serta kredensial `CLOUDINARY_*`.

3. **Jalankan migrasi & seed database**
   ```bash
   npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan server development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` untuk halaman publik dan `http://localhost:3000/admin/login` untuk dashboard administrator.
