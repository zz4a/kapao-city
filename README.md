# Kapao City — Digital Guestbook

Next.js 15 (App Router) · TypeScript · Tailwind v4 · Drizzle + Neon PostgreSQL · Cloudinary · GSAP/ScrollTrigger/SplitType · Motion · Lenis.
Spesifikasi lengkap: `docs/PRD.md`, panduan handoff awal: `docs/HANDOFF.md`.

## Setup cepat

```bash
npm install
cp .env.example .env.local        # isi DATABASE_URL, AUTH_SECRET, CLOUDINARY_*, SEED_ADMIN_*
npm run db:migrate                # menerapkan folder drizzle/
npm run db:seed                   # pilihan formulir awal + superadmin dari SEED_ADMIN_*
npm run dev                       # http://localhost:3000
```

- `AUTH_SECRET`: `openssl rand -base64 32`
- Password seed minimal 12 karakter; placeholder ditolak. Hapus `SEED_ADMIN_PASSWORD` dari env setelah seed.
- Login admin: `/admin/login`. Tidak ada pendaftaran publik.

## Deploy ke Vercel

1. Push ke Git, import di Vercel (preset Next.js).
2. Isi semua variabel dari `.env.example` (kecuali `SEED_*`) untuk Production/Preview.
3. Jalankan `npm run db:migrate` dan `npm run db:seed` **sekali** dari mesin Anda dengan `DATABASE_URL` production.
4. Deploy dan lakukan smoke test (lihat checklist di `docs/HANDOFF.md` §16–17). Geolocation & kamera hanya berfungsi di HTTPS.

## Arsitektur

```
src/app            halaman (public /, admin /admin/*), route handler (/api/admin/*, /api/health)
src/actions        Server Actions (validasi Zod → auth → service)
src/services       aturan bisnis & query Drizzle (server-only)
src/db             schema, koneksi Neon (lazy), seed
src/lib            auth (jose + bcryptjs), cloudinary, validasi, rate-limit, util
src/components     ui · public · guestbook · admin · motion
drizzle/           migrasi SQL
```

## Keputusan teknis & catatan

| Topik | Keputusan |
|---|---|
| Auth | JWT HS256 di cookie `HttpOnly`/`Secure`/`SameSite=Lax`, 12 jam. `middleware.ts` hanya lapisan awal; setiap page/action/route memeriksa ulang sesi **dan role dari DB**. Role: `viewer` (lihat) < `admin` (kelola data) < `superadmin` (akun, retensi). |
| Foto pengunjung | Di Cloudinary dengan delivery `authenticated`. Browser admin memuatnya lewat proxy `/api/admin/photo/[id]` (cek sesi); URL Cloudinary bertanda tangan tidak pernah dikirim ke browser. Foto & lokasi tidak pernah tampil publik. |
| Ukuran upload | Foto dikompres di browser (maks 1600 px) karena request body Vercel ±4,5 MB. Batas server dapat diatur di Pengaturan (maks 4 MB). |
| Lokasi | Hanya GPS browser (tanpa fallback IP). Koordinat dibulatkan ±1 m, tersimpan beserta akurasi & timestamp; server menolak lokasi lebih tua dari 60 menit. Reverse geocoding tidak diaktifkan (butuh provider + kebijakan privasi); detail menyediakan tautan peta. |
| Kirim ganda | Tombol terkunci + `submission_key` unik di DB (idempoten) + kompensasi hapus file Cloudinary jika insert gagal. |
| Anti-spam | Rate limit in-memory per instance (form 6/10 menit/IP, login 15/15 menit/IP & 6/email), honeypot. Untuk trafik tinggi ganti dengan Upstash Redis / Vercel KV; CAPTCHA belum dipasang. |
| Kategori | Kategori yang sudah dipakai kunjungan hanya dinonaktifkan saat dihapus agar riwayat utuh. Tambahan kolom di luar PRD: `requires_detail` (pilihan "Lainnya"), `submission_key`, `focal_x/focal_y` (titik fokus gambar). |
| Gambar | `<img>` + transformasi URL Cloudinary (`f_auto,q_auto`, srcset) menggantikan `next/image`, karena sumber gambar bisa URL online sembarang. Fallback otomatis ke `/fallback.svg`. |
| Font | Self-hosted lewat `@fontsource-variable` (Plus Jakarta Sans + Inter), tanpa request ke Google saat build. |
| Retensi | Atur masa simpan di Pengaturan; tombol superadmin menghapus data kedaluwarsa (belum otomatis — tambahkan Vercel Cron bila perlu). |
| Konten awal | Tidak ada data kunjungan atau gambar dummy. Landing page menampilkan fallback sampai admin menambah foto di `/admin/gallery`. |

## Perintah

`npm run dev | build | start | typecheck | db:generate | db:migrate | db:studio | db:seed`
