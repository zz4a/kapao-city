# KAPAO CITY — Developer Handoff & Setup Guide

Dokumen ini adalah panduan implementasi teknis untuk membangun **Kapao City Digital Guestbook** berdasarkan PRD. Target pembacanya adalah developer atau AI coding agent yang melakukan vibe coding.

> **Arsitektur penting:** proyek ini tidak membutuhkan backend server terpisah. Backend berjalan di dalam aplikasi Next.js melalui Server Actions, Route Handlers, dan modul server-only. Frontend memanggil fungsi server atau endpoint internal tersebut. Neon PostgreSQL menjadi database, Drizzle ORM menjadi lapisan query, dan Cloudinary menjadi penyimpanan gambar.

---

## 1. Isi paket

- `README.md` — panduan setup backend, konfigurasi frontend, alur integrasi, deployment, dan troubleshooting.
- `PRD.md` — Product Requirements Document lengkap sebagai sumber kebutuhan produk.

## 2. Arsitektur aplikasi

```text
Browser (Guest / Admin)
        |
        v
Next.js App Router
  |                 |
  |                 +--> Client Components (UI, form, camera, geolocation)
  |
  +--> Server Actions / Route Handlers
             |
             +--> Zod validation
             +--> Authentication & authorization
             +--> Business logic (server-only)
             |
             +--> Drizzle ORM ------> Neon PostgreSQL
             |
             +--> Cloudinary API ---> Image storage
```

### Tanggung jawab setiap lapisan

| Lapisan | Tanggung jawab |
|---|---|
| UI / Client Components | Render halaman, interaksi, form state, kamera, geolocation |
| Server Actions | Mutasi internal seperti create visitor, update content, delete gallery |
| Route Handlers | Endpoint yang perlu HTTP interface, misalnya upload signature atau export |
| Validation | Validasi input menggunakan Zod di server |
| Services | Aturan bisnis dan orkestrasi operasi |
| Data access | Query database melalui Drizzle |
| Neon | Menyimpan data relasional |
| Cloudinary | Menyimpan file foto secara persisten |
| Auth | Login admin, session, proteksi route dan operasi |

**Jangan** menghubungkan browser langsung ke Neon atau mengirim secret Cloudinary ke frontend.

---

## 3. Prasyarat

Install terlebih dahulu:

- Node.js versi LTS yang kompatibel dengan versi Next.js yang dipilih.
- npm (atau package manager lain; contoh di bawah menggunakan npm).
- Git.
- Akun Vercel.
- Database Neon PostgreSQL.
- Akun Cloudinary.
- Editor kode dan terminal.

Pastikan versi dependency dipilih dan dikunci di `package-lock.json`. Jangan mengandalkan versi package yang tidak dipastikan kompatibilitasnya.

---

## 4. Buat project Next.js

Jika memulai dari nol:

```bash
npx create-next-app@latest kapao-city \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd kapao-city
```

Pilih konfigurasi yang konsisten dengan project yang dibuat. PRD menetapkan Next.js App Router, TypeScript, dan Tailwind CSS v4.

Install dependency inti:

```bash
npm install drizzle-orm @neondatabase/serverless zod
npm install cloudinary
npm install motion gsap lenis split-type
npm install lucide-react
npm install bcryptjs
npm install jose
npm install server-only
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu
npm install clsx tailwind-merge class-variance-authority
```

Untuk development dan migration:

```bash
npm install -D drizzle-kit
```

Tambahkan komponen shadcn/ui sesuai kebutuhan melalui CLI resminya. Radix/shadcn digunakan sebagai primitive yang dapat di-styling ulang, bukan sebagai alasan untuk memakai tampilan template default.

> Catatan: `motion` adalah package Motion for React. Jika project memilih Framer Motion versi lama, gunakan satu pendekatan yang konsisten dan jangan memasang keduanya tanpa alasan.

---

## 5. Siapkan layanan eksternal

### 5.1 Neon PostgreSQL

1. Buat project PostgreSQL di Neon.
2. Pilih region yang dekat dengan deployment dan pengguna.
3. Salin connection string dari dashboard Neon.
4. Gunakan connection string pooled untuk runtime serverless jika disediakan Neon.
5. Simpan sebagai `DATABASE_URL` di environment lokal dan Vercel.

Jangan menaruh connection string di file yang dikirim ke Git atau di variable `NEXT_PUBLIC_*`.

### 5.2 Cloudinary

1. Buat akun Cloudinary.
2. Buka dashboard dan salin Cloud Name, API Key, dan API Secret.
3. Simpan ketiganya di environment server.
4. Tentukan folder terpisah, misalnya:
   - `kapao/visitors`
   - `kapao/gallery`

Foto pengunjung bersifat privat sesuai PRD. Jangan menganggap URL gambar biasa otomatis privat. Untuk produksi, pilih strategi akses privat yang sesuai, misalnya authenticated delivery atau signed URL berumur pendek. Jangan menyimpan foto pengunjung pada folder publik yang dapat ditebak URL-nya.

Untuk gambar landing page, gunakan delivery yang memang boleh diakses publik.

---

## 6. Environment variables

Buat `.env.local` di root project:

```dotenv
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Database — Neon PostgreSQL
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require

# Authentication
AUTH_SECRET=REPLACE_WITH_A_LONG_RANDOM_SECRET
ADMIN_SESSION_COOKIE=kapao_admin_session

# Cloudinary — server only
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Upload policy
MAX_VISITOR_PHOTO_MB=8
MAX_GALLERY_IMAGE_MB=12
```

Generate secret autentikasi yang kuat:

```bash
openssl rand -base64 32
```

### Aturan environment

- Jangan commit `.env.local`.
- Tambahkan `.env*` ke `.gitignore`, tetapi pertahankan `.env.example`.
- Hanya variable yang memang aman untuk browser boleh memakai prefix `NEXT_PUBLIC_`.
- `DATABASE_URL`, `AUTH_SECRET`, dan Cloudinary API Secret harus tetap server-only.
- Validasi environment saat aplikasi start menggunakan schema Zod.
- Di Vercel, isi variable untuk Development, Preview, dan Production sesuai kebutuhan.

Buat `.env.example` dengan placeholder, bukan kredensial asli.

---

## 7. Struktur folder yang direkomendasikan

Struktur berikut merupakan rekomendasi implementasi. Boleh disesuaikan, tetapi pisahkan UI, business logic, dan akses data.

```text
src/
├── app/
│   ├── (public)/
│   │   └── page.tsx
│   ├── (auth)/
│   │   └── admin/
│   │       └── login/page.tsx
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── visitors/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── gallery/page.tsx
│   │   ├── content/page.tsx
│   │   ├── settings/page.tsx
│   │   └── users/page.tsx
│   ├── api/
│   │   ├── health/route.ts
│   │   └── admin/export/route.ts
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── public/
│   ├── guestbook/
│   ├── admin/
│   ├── motion/
│   └── ui/
├── db/
│   ├── schema/
│   ├── index.ts
│   └── seed.ts
├── lib/
│   ├── auth/
│   ├── cloudinary/
│   ├── env.ts
│   ├── validations/
│   └── utils.ts
├── actions/
│   ├── guestbook.ts
│   ├── visitors.ts
│   ├── gallery.ts
│   ├── content.ts
│   └── settings.ts
├── services/
│   ├── visitor.service.ts
│   ├── gallery.service.ts
│   └── analytics.service.ts
└── middleware.ts

drizzle/
public/
drizzle.config.ts
```

Catatan:
- Gunakan `server-only` pada modul yang berisi secret atau akses database.
- Jangan mengimpor modul database/Cloudinary ke Client Component.
- Route group `(public)` dan `(auth)` tidak mengubah URL.
- Pastikan route login sesuai struktur final. Contoh di atas menghasilkan `/admin/login`.

---

## 8. Hubungkan Drizzle ke Neon

### 8.1 Buat konfigurasi Drizzle

`drizzle.config.ts`:

```ts
import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

### 8.2 Buat koneksi database

`src/db/index.ts`:

```ts
import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL belum dikonfigurasi.");
}

const sql = neon(databaseUrl);

export const db = drizzle(sql, { schema });
```

Untuk operasi transaksi atau kebutuhan driver yang berbeda, evaluasi driver Neon yang sesuai. Jangan mengasumsikan HTTP driver mendukung seluruh pola transaksi interaktif.

### 8.3 Definisikan schema

Buat schema sesuai PRD: `admins`, `visitors`, `visit_purposes`, `referral_sources`, `gallery_images`, `site_settings`, dan `audit_logs`.

Rekomendasi tipe:
- ID: UUID.
- Timestamp: `timestamp with time zone`.
- Koordinat: numeric/double precision.
- `is_active`, `is_hero`: boolean.
- `metadata` dan `setting_value`: JSONB jika bentuk datanya fleksibel.

Tambahkan:
- Foreign key untuk relasi visitor ke purpose dan referral.
- Index pada `visited_at`, `name`, dan foreign key yang sering difilter.
- Unique constraint pada email admin dan key pengaturan.
- Check constraint untuk latitude (-90 sampai 90) dan longitude (-180 sampai 180).

Jangan menyimpan password plaintext.

### 8.4 Migration

Tambahkan script ke `package.json`:

```json
{
  "scripts": {
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx src/db/seed.ts"
  }
}
```

Jika menggunakan seed TypeScript, install `tsx` sebagai dev dependency:

```bash
npm install -D tsx
```

Jalankan:

```bash
npm run db:generate
npm run db:migrate
```

Jalankan seed hanya setelah memastikan database yang dituju benar:

```bash
npm run db:seed
```

Jangan menjalankan seed admin default dengan password yang diketahui publik di production.

---

## 9. Backend: cara kerja dan kontrak fungsi

Backend berada di Next.js, bukan aplikasi Express terpisah.

### 9.1 Alur request

1. Client mengirim data melalui Server Action atau Route Handler.
2. Server memvalidasi input menggunakan Zod.
3. Server memeriksa rate limit dan aturan autentikasi/otorisasi.
4. Service menjalankan aturan bisnis.
5. Repository/Drizzle membaca atau menulis Neon.
6. Jika ada file, server mengunggah atau menghapus file melalui Cloudinary.
7. Server mengembalikan hasil minimum yang diperlukan UI.
8. UI menampilkan loading, success, atau error state.

### 9.2 Operasi guestbook

Sediakan operasi server untuk:
- Mengambil daftar pilihan purpose dan referral yang aktif.
- Membuat catatan kunjungan.
- Mengunggah foto pengunjung dengan validasi server.
- Mengembalikan status sukses/gagal.

Guest hanya boleh membuat kunjungan dan membaca pilihan form yang memang publik. Jangan sediakan operasi publik untuk membaca daftar visitor atau detail visitor.

### 9.3 Operasi admin

Semua operasi berikut wajib memverifikasi session admin di server:
- List visitor dengan pagination, search, dan filter.
- Get visitor detail.
- Update visitor.
- Delete visitor.
- Export visitor CSV.
- Dashboard analytics.
- CRUD gallery.
- Update content dan site settings.
- CRUD visit purpose dan referral source.
- Manajemen admin sesuai kebijakan role.

Jangan hanya menyembunyikan tombol di frontend. Otorisasi wajib dilakukan di setiap Server Action/Route Handler yang sensitif.

### 9.4 Bentuk response yang konsisten

Gunakan pola hasil yang seragam, misalnya:

```ts
type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };
```

Jangan mengirim stack trace, query SQL, secret, atau informasi internal ke browser.

---

## 10. Frontend: cara konfigurasi dan konsumsi backend

Frontend tidak mengakses database secara langsung. Ada dua pola utama.

### Pola A — Server Component untuk membaca data

Gunakan Server Component untuk data awal yang dapat diambil di server, misalnya:
- Konten landing page.
- Galeri publik yang aktif.
- Pilihan kategori guestbook.
- Data dashboard setelah session admin diverifikasi.

Contoh:

```tsx
// Server Component
import { getPublicLandingData } from "@/services/public.service";
import { LandingPage } from "@/components/public/landing-page";

export default async function Page() {
  const data = await getPublicLandingData();
  return <LandingPage initialData={data} />;
}
```

Service tersebut berjalan di server. Jangan menandai fungsi server-only sebagai Client Component.

### Pola B — Server Action untuk mutasi

Gunakan Server Action untuk:
- Submit guestbook.
- Update visitor.
- Delete visitor.
- Update gallery.
- Update konten.

Contoh pola pemanggilan dari Client Component:

```tsx
"use client";

import { useState } from "react";
import { createGuestbookEntry } from "@/actions/guestbook";

export function GuestbookForm() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(formData: FormData) {
    setPending(true);
    setMessage("");

    try {
      const result = await createGuestbookEntry(formData);

      if (!result.success) {
        setMessage(result.error.message);
        return;
      }

      setMessage("Kunjungan berhasil dicatat.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form action={handleSubmit}>
      {/* Render input sesuai schema guestbook */}
      <button type="submit" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim kunjungan"}
      </button>
      <p aria-live="polite">{message}</p>
    </form>
  );
}
```

Contoh ini menunjukkan pola integrasi, bukan implementasi form lengkap. Sesuaikan dengan validasi, upload, geolocation, dan error state pada PRD.

### Kapan menggunakan Route Handler?

Gunakan Route Handler bila dibutuhkan:
- Endpoint HTTP untuk integrasi eksternal.
- Upload flow yang memakai signed upload.
- CSV download.
- Health check.
- Webhook dari layanan eksternal.

Jangan membuat API route untuk setiap fungsi secara otomatis jika Server Action sudah lebih tepat.

---

## 11. Integrasi geolocation dan kamera

### Geolocation

Browser meminta izin melalui Geolocation API. Jalankan dari Client Component setelah tindakan pengguna, bukan saat render awal.

Contoh:

```ts
navigator.geolocation.getCurrentPosition(
  (position) => {
    const location = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      capturedAt: new Date(position.timestamp).toISOString(),
    };

    // Simpan ke form state, lalu kirim ke server.
  },
  (error) => {
    // Tampilkan instruksi sesuai jenis error.
  },
  {
    enableHighAccuracy: true,
    timeout: 15000,
    maximumAge: 0,
  }
);
```

Geolocation memerlukan secure context: HTTPS pada production (localhost biasanya diizinkan untuk development). Pengunjung harus memberikan izin. Jangan mengganti lokasi yang gagal dengan IP geolocation.

### Kamera dan upload

- Gunakan `<input type="file" accept="image/*" capture="user">` sebagai jalur sederhana pada perangkat mobile.
- Berikan pilihan upload dari galeri.
- Jika membutuhkan preview kamera live dan pilihan kamera depan/belakang, gunakan `navigator.mediaDevices.getUserMedia` dan hentikan semua media track setelah selesai.
- Selalu sediakan fallback upload file.
- Validasi ukuran dan MIME type di browser untuk UX, lalu ulangi validasi di server.
- Jangan mempercayai `Content-Type` dari client saja; periksa isi file bila memungkinkan.

---

## 12. Cloudinary upload flow

Dua pendekatan yang dapat dipakai:

### Pilihan 1 — Server-side upload

1. Client mengirim file ke Server Action/Route Handler.
2. Server memvalidasi file dan ukuran.
3. Server mengunggah file ke Cloudinary menggunakan secret.
4. Server menyimpan `secure_url` dan `public_id` ke database.
5. Server mengembalikan status upload.

Kelebihan: secret tetap di server dan kontrol penuh. Kekurangan: file melewati server aplikasi dan ada batas ukuran/request yang perlu diperhatikan.

### Pilihan 2 — Signed direct upload

1. Client meminta signature ke endpoint server yang sudah memverifikasi aturan.
2. Server membuat signature menggunakan Cloudinary API Secret.
3. Client upload langsung ke Cloudinary menggunakan signature.
4. Server memverifikasi hasil upload sebelum menyimpan referensi ke database.

Kelebihan: mengurangi beban transfer pada fungsi server. Kekurangan: implementasi lebih kompleks dan hasil upload tetap harus diverifikasi server.

**Rekomendasi:** mulai dengan server-side upload untuk implementasi sederhana, lalu evaluasi signed direct upload jika ukuran atau volume upload meningkat. Foto pengunjung harus menggunakan pengaturan akses privat yang tepat.

### Konsistensi database dan storage

Database dan Cloudinary bukan satu transaksi atomik. Rancang kompensasi:
- Jika upload berhasil tetapi insert database gagal, hapus asset yang baru diunggah.
- Jika record dihapus, hapus asset terkait setelah operasi database berhasil atau melalui job/retry yang aman.
- Catat kegagalan cleanup agar tidak meninggalkan file yatim.

---

## 13. Autentikasi admin

PRD tidak mengizinkan registrasi admin publik.

Implementasikan:
- Pembuatan admin pertama melalui script seed atau perintah CLI yang dijalankan operator.
- Password di-hash dengan algoritma password hashing yang sesuai.
- Session ditandatangani atau dienkripsi menggunakan secret server.
- Cookie `HttpOnly`, `Secure` pada production, `SameSite` yang sesuai, dan path yang tepat.
- Expiry dan logout.
- Pemeriksaan session pada setiap operasi sensitif.
- Rate limiting login.
- Tidak ada tombol sign-up publik.

`middleware.ts` dapat digunakan untuk pemeriksaan awal/routing, tetapi bukan satu-satunya lapisan keamanan. Periksa session dan role lagi di server action, service, atau Route Handler.

---

## 14. GSAP, ScrollTrigger, SplitType, Motion, dan Lenis

- Gunakan GSAP + ScrollTrigger untuk koreografi scroll.
- Gunakan SplitType untuk memecah heading menjadi kata sebelum reveal.
- Gunakan Motion for React untuk interaksi komponen.
- Gunakan Lenis untuk smooth scrolling dan sinkronkan update dengan ScrollTrigger.
- Inisialisasi browser-only animation di Client Component menggunakan `useEffect` atau `useLayoutEffect` yang sesuai.
- Bersihkan GSAP context, ScrollTrigger, Lenis listener, dan instance saat komponen unmount.
- Gunakan `gsap.matchMedia()` atau kondisi setara untuk breakpoint.
- Hormati `prefers-reduced-motion`.
- Hindari animasi berat pada form, input, dan perangkat mobile berperforma rendah.

Jangan menginisialisasi library yang mengakses `window` pada Server Component.

---

## 15. Jalankan secara lokal

Setelah `.env.local`, schema, dan migration siap:

```bash
npm run dev
```

Buka `http://localhost:3000`.

Sebelum menguji:
1. Pastikan Neon dapat diakses.
2. Pastikan migration sudah diterapkan.
3. Pastikan seed admin sudah dibuat secara aman.
4. Pastikan Cloudinary credentials benar.
5. Uji landing page tanpa login.
6. Uji submit guestbook.
7. Uji akses `/admin` tanpa session (harus ditolak/diarahkan ke login).
8. Uji semua operasi admin dengan session valid.
9. Pastikan tidak ada endpoint publik yang mengembalikan data visitor.

---

## 16. Deployment ke Vercel

1. Push project ke Git provider.
2. Import repository ke Vercel.
3. Set framework preset Next.js.
4. Tambahkan seluruh environment variables di Vercel.
5. Pastikan `DATABASE_URL` menunjuk ke database environment yang benar.
6. Jalankan migration sebagai langkah deployment yang terkontrol.
7. Deploy.
8. Uji production smoke test.

### Migration di production

Jangan menjalankan migration secara bersamaan dari banyak instance aplikasi. Jalankan migration sebagai langkah terpisah/terkontrol menggunakan environment production yang benar. Simpan migration files di repository.

### Checklist deployment

- [ ] Environment variables terisi.
- [ ] Database production benar.
- [ ] Migration berhasil.
- [ ] Admin pertama dibuat dengan kredensial aman.
- [ ] Cloudinary upload berjalan.
- [ ] URL dan domain production menggunakan HTTPS.
- [ ] Geolocation berfungsi di HTTPS.
- [ ] Admin route terlindungi.
- [ ] Visitor data tidak dapat dibaca publik.
- [ ] Backup database dan kebijakan retensi dipertimbangkan.

---

## 17. Testing minimum sebelum dianggap selesai

### Guest
- [ ] Submit valid berhasil.
- [ ] Nama kosong ditolak.
- [ ] Asal kosong ditolak.
- [ ] Lokasi ditolak browser ditangani dengan benar.
- [ ] Foto kosong ditolak.
- [ ] File bukan gambar ditolak.
- [ ] File terlalu besar ditolak.
- [ ] Double submit dicegah.
- [ ] Guest tidak bisa membaca visitor lain.

### Admin
- [ ] Login valid berhasil.
- [ ] Password salah ditolak.
- [ ] Session expired ditangani.
- [ ] Admin dapat melihat visitor.
- [ ] Search/filter/pagination bekerja.
- [ ] Update dan delete bekerja.
- [ ] Gallery CRUD bekerja.
- [ ] Konten dan settings tersimpan.
- [ ] Export hanya bisa diakses admin.
- [ ] Aktivitas sensitif tercatat di audit log.

### UI/UX
- [ ] Mobile, tablet, desktop diuji.
- [ ] Dark dan light theme konsisten.
- [ ] Form dapat digunakan dengan keyboard.
- [ ] Focus state terlihat.
- [ ] Reduced motion dihormati.
- [ ] Animasi tidak menyebabkan layout shift.
- [ ] Loading, empty, error, dan success state tersedia.

---

## 18. Troubleshooting

| Masalah | Pemeriksaan |
|---|---|
| `DATABASE_URL` undefined | Periksa `.env.local`, restart dev server, dan cek nama variable |
| Koneksi Neon gagal | Periksa URL, password, SSL, dan pooled connection |
| Migration gagal | Pastikan schema path, dialect, dan database target benar |
| Cloudinary unauthorized | Periksa Cloud Name, API Key, API Secret, dan server environment |
| Upload berhasil tapi record tidak ada | Tambahkan cleanup/compensation dan cek error database |
| Geolocation tidak tersedia | Pastikan HTTPS/localhost dan izin lokasi diberikan |
| Kamera tidak terbuka | Periksa permission browser, secure context, dan fallback file input |
| Admin route masih terbuka | Periksa session guard dan otorisasi di server action/route |
| Tema berkedip saat load | Terapkan theme initialization sebelum hydration dan konfigurasi theme provider |
| GSAP tidak berjalan | Pastikan Client Component, plugin registration, dan cleanup lifecycle |

---

## 19. Instruksi kerja untuk AI coding agent

Gunakan PRD.md sebagai sumber kebenaran kebutuhan produk. README ini menjadi panduan teknis implementasi dan integrasi.

Urutan kerja yang disarankan:

1. Baca seluruh `PRD.md` dan `README.md`.
2. Audit struktur repository sebelum mengubah file.
3. Buat implementation plan dan daftar file yang akan dibuat.
4. Implementasikan fondasi, schema, migration, dan autentikasi terlebih dahulu.
5. Implementasikan service dan backend operations sebelum menghubungkan UI.
6. Hubungkan frontend ke Server Components dan Server Actions/Route Handlers sesuai kebutuhan.
7. Implementasikan landing page dan guestbook.
8. Implementasikan dashboard admin.
9. Implementasikan motion dan visual polish setelah alur inti stabil.
10. Jalankan lint, typecheck, build, dan test.
11. Perbaiki error nyata; jangan menyembunyikan error dengan `any`, mock data, atau hardcoded success.
12. Laporkan fitur yang selesai, environment yang masih perlu diisi, migration yang perlu dijalankan, dan keterbatasan yang belum diselesaikan.

### Aturan wajib

- Jangan membuat backend palsu berbasis localStorage.
- Jangan menggunakan data dummy seolah data production.
- Jangan expose secret ke browser.
- Jangan membuat public endpoint untuk visitor history.
- Jangan menganggap UI guard sebagai authorization.
- Jangan menyimpan file upload permanen di filesystem Vercel.
- Jangan menandai fitur selesai jika belum diuji.
- Jangan menghapus atau mengubah requirement PRD tanpa alasan yang dijelaskan.
- Jika ada keputusan yang belum ditentukan (misalnya batas ukuran file, kebijakan retensi, atau provider geocoding), pilih default aman, dokumentasikan, dan buat mudah dikonfigurasi.

---

## 20. Keputusan teknis yang perlu dikonfirmasi saat implementasi

PRD mengizinkan beberapa pilihan. Tetapkan satu pilihan sebelum implementasi agar tidak mencampur pola:

1. **Storage:** Cloudinary direkomendasikan untuk paket awal.
2. **Database:** Neon PostgreSQL + Drizzle.
3. **Backend:** Next.js Server Actions dan Route Handlers; tidak perlu server Express terpisah.
4. **Authentication:** session admin server-side; tidak ada public sign-up.
5. **Geocoding:** koordinat GPS wajib disimpan; reverse geocoding bersifat tambahan dan membutuhkan provider serta kebijakan privasi.
6. **Visitor photo privacy:** tentukan private delivery/signed URL sebelum produksi.
7. **Admin bootstrap:** gunakan seed/CLI aman untuk membuat admin pertama.
8. **Retention:** tetapkan jangka waktu penyimpanan dan proses penghapusan data sebelum go-live.

---

**Selesai.** Implementasi dinyatakan siap rilis hanya setelah acceptance criteria pada PRD dan checklist teknis di README diverifikasi.
