# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# KAPAO CITY — DIGITAL GUESTBOOK

**Product Type:** Web Application  
**Platform:** Responsive Web Application  
**Version:** 1.0  
**Status:** Initial Product Specification  
**Primary Framework:** Next.js (App Router)  
**Deployment Target:** Vercel

---

# 1. PRODUCT OVERVIEW

## 1.1. Deskripsi Produk

Kapao City Digital Guestbook merupakan aplikasi buku tamu digital berbasis web yang dirancang untuk mendokumentasikan setiap kunjungan tamu secara modern, interaktif, dan terstruktur.

Aplikasi ini menggantikan sistem buku tamu konvensional dengan pengalaman digital yang lebih intuitif melalui pengisian identitas pengunjung, dokumentasi foto, informasi lokasi terkini, alasan kunjungan, serta sumber informasi mengenai Kapao City.

Website mengutamakan pengalaman visual yang premium dengan perpaduan Material Design 3, Liquid Glass, dan estetika warm green.

## 1.2. Tujuan Produk

1. Mendigitalisasi proses pencatatan kunjungan di Kapao City.
2. Mempermudah tamu melakukan registrasi tanpa harus membuat akun.
3. Mendokumentasikan kunjungan melalui foto pengunjung.
4. Menyediakan informasi lokasi aktual saat kunjungan berlangsung.
5. Mempermudah administrator mengelola seluruh data kunjungan.
6. Membangun identitas digital Kapao City melalui website yang modern dan representatif.

## 1.3. Target Pengguna

### Guest (Pengunjung)

Pengunjung yang ingin melakukan pencatatan kunjungan tanpa registrasi akun.

### Admin (Administrator)

Pengelola Kapao City yang memiliki akses penuh terhadap pengaturan website, data kunjungan, konten, dan konfigurasi sistem.

---

# 2. USER ROLES & PERMISSIONS

## 2.1. Guest

Guest tidak diwajibkan melakukan login ataupun membuat akun.

Hak akses:
- Melihat landing page Kapao City.
- Melihat galeri foto Kapao City.
- Mengisi formulir buku tamu.
- Mengambil foto langsung menggunakan kamera atau mengunggah foto dari perangkat.
- Mengirimkan data kunjungan.
- Mendapatkan konfirmasi bahwa kunjungan berhasil dicatat.

Guest tidak memiliki akses untuk:
- Melihat riwayat kunjungan.
- Melihat data pengunjung lainnya.
- Mengubah data kunjungan setelah dikirim.
- Mengakses halaman administrator.

## 2.2. Admin

Admin memiliki kontrol penuh terhadap sistem melalui dashboard khusus.

Hak akses:
- Melihat seluruh riwayat kunjungan.
- Melihat detail identitas pengunjung.
- Melihat dokumentasi foto pengunjung.
- Melihat lokasi kunjungan.
- Mengedit data pengunjung.
- Menghapus data kunjungan.
- Melakukan pencarian dan penyaringan data.
- Mengelola galeri landing page.
- Mengunggah dan menghapus foto Kapao City.
- Mengatur konten landing page.
- Mengatur tema dan konfigurasi tampilan.
- Mengelola kategori alasan kunjungan.
- Mengelola sumber informasi atau referral.
- Mengelola akun administrator.
- Mengekspor data kunjungan.

**Catatan:** Admin harus melalui autentikasi sebelum mengakses dashboard. Sistem tidak menyediakan registrasi admin secara publik.

---

# 3. WEBSITE STRUCTURE

Aplikasi menggunakan pendekatan Single Landing Page untuk seluruh pengalaman publik, sedangkan administrator memiliki dashboard terpisah.

## 3.1. Public Website

Route: `/`

Landing page menjadi halaman utama yang dapat diakses siapa saja.

Urutan section:
1. Hero Section / Photo Showcase.
2. About Kapao City.
3. Photo Gallery.
4. Guestbook Call to Action.
5. Guestbook Form.
6. Footer.

Tidak ada halaman publik untuk menampilkan riwayat pengunjung.

## 3.2. Admin Dashboard

Route: `/admin`

Sub-route:
- `/admin/login`
- `/admin/dashboard`
- `/admin/visitors`
- `/admin/visitors/[id]`
- `/admin/gallery`
- `/admin/content`
- `/admin/settings`
- `/admin/users`

Seluruh route administrator wajib dilindungi autentikasi dan otorisasi.

---

# 4. CORE FEATURES

## 4.1. Landing Page — Photo Showcase

Landing page merupakan elemen utama yang pertama kali dilihat pengunjung.

**Prioritas desain:** Visual storytelling melalui fotografi Kapao City.

Fitur:
- Hero section menggunakan foto Kapao City berukuran besar.
- Mendukung beberapa slot gambar.
- Gambar dapat berasal dari aset lokal maupun URL gambar online.
- Mendukung pengaturan gambar melalui dashboard admin.
- Admin dapat mengatur urutan gambar.
- Mendukung pergantian gambar dengan transisi yang halus.
- Overlay teks dan elemen navigasi yang minimalis.
- CTA menuju formulir buku tamu.

Ketentuan:
- Gunakan gambar berkualitas tinggi.
- Terapkan object-fit dan focal point agar gambar tetap proporsional pada berbagai ukuran layar.
- Sediakan fallback image jika gambar gagal dimuat.
- Optimalkan ukuran gambar agar performa tetap baik.

Admin dapat mengelola:
- Menambahkan gambar.
- Menghapus gambar.
- Mengganti gambar.
- Mengubah urutan gambar.
- Mengatur gambar utama.
- Mengatur caption dan deskripsi gambar.

## 4.2. Digital Guestbook Form

Fitur utama yang digunakan pengunjung untuk mencatat kunjungan.

Pengisian formulir tidak memerlukan akun.

### A. Visitor Identity

Field wajib:

| Field | Tipe | Keterangan |
|---|---|---|
| Nama | Text | Nama lengkap pengunjung |
| Asal | Text | Kota, daerah, atau instansi asal |
| Lokasi | Geolocation | Lokasi aktual pengunjung |
| Foto | Image Upload | Foto dokumentasi pengunjung |
| Alasan Kunjungan | Select / Text | Tujuan kedatangan |
| Sumber Informasi | Select | Mengetahui Kapao City dari mana |

### B. Geolocation System

Sistem harus dapat mengambil lokasi terkini menggunakan Geolocation API pada browser.

Ketentuan:
- Meminta izin akses lokasi kepada pengunjung.
- Mengambil koordinat latitude dan longitude.
- Mengambil timestamp saat lokasi diperoleh.
- Menampilkan status pengambilan lokasi.
- Menampilkan informasi lokasi yang berhasil diperoleh.
- Menangani kondisi ketika izin lokasi ditolak.
- Menangani kondisi ketika perangkat tidak memiliki akses GPS atau lokasi tidak tersedia.

Jika pengambilan lokasi gagal, pengunjung diberikan instruksi untuk mengaktifkan izin lokasi dan mencoba kembali.

Sistem tidak boleh diam-diam mengganti lokasi aktual dengan lokasi perkiraan berdasarkan IP.

Lokasi yang disimpan harus memiliki tingkat akurasi dan timestamp jika tersedia.

### C. Visitor Photo

Foto pengunjung merupakan field wajib.

Metode pengambilan:
- Menggunakan kamera perangkat.
- Mengunggah foto dari galeri atau penyimpanan perangkat.

Ketentuan:
- Mendukung kamera depan dan belakang jika perangkat memungkinkan.
- Menampilkan preview foto sebelum dikirim.
- Menyediakan tombol retake atau ganti foto.
- Melakukan validasi format dan ukuran file.
- Mendukung JPG, JPEG, PNG, dan WebP.
- Menampilkan loading indicator selama proses upload.

Foto tidak boleh langsung dipublikasikan kepada pengunjung lain.

### D. Visit Purpose

Pengunjung wajib memilih atau mengisi alasan kunjungan.

Contoh kategori awal:
- Wisata / Rekreasi.
- Kunjungan Pribadi.
- Pendidikan.
- Pekerjaan / Bisnis.
- Acara / Kegiatan.
- Kunjungan Instansi.
- Lainnya.

Jika memilih Lainnya, tampilkan input tambahan.

Kategori dapat dikelola oleh administrator.

### E. Referral Source

Field untuk mengetahui dari mana pengunjung memperoleh informasi mengenai Kapao City.

Pilihan awal:
- Instagram.
- TikTok.
- Facebook.
- Google / Google Maps.
- Teman atau Keluarga.
- Rekomendasi Orang Lain.
- Media Massa.
- Melihat Langsung.
- Lainnya.

Admin dapat menambahkan, mengubah, dan menghapus pilihan sumber informasi.

Jika memilih Lainnya, tampilkan input tambahan.

### F. Submission

Sebelum mengirimkan formulir:
- Pastikan seluruh field wajib telah terisi.
- Validasi foto.
- Pastikan lokasi berhasil diperoleh.
- Tampilkan ringkasan data.
- Sediakan persetujuan penggunaan data dan foto untuk keperluan dokumentasi internal.

Setelah pengiriman berhasil:
- Tampilkan success state.
- Berikan pesan bahwa kunjungan berhasil dicatat.
- Sediakan tombol kembali ke landing page.
- Bersihkan formulir setelah berhasil dikirim.

Sistem harus mencegah pengiriman formulir berulang akibat double-click atau jaringan lambat.

---

# 5. ADMIN DASHBOARD

Dashboard dirancang sebagai pusat pengelolaan seluruh aktivitas buku tamu.

## 5.1. Overview Dashboard

Menampilkan informasi ringkas:
- Total pengunjung.
- Pengunjung hari ini.
- Pengunjung minggu ini.
- Pengunjung bulan ini.
- Grafik jumlah kunjungan.
- Distribusi alasan kunjungan.
- Distribusi sumber informasi.
- Aktivitas kunjungan terbaru.

Gunakan visualisasi data yang bersih dan mudah dibaca.

## 5.2. Visitor Management

Halaman pengelolaan seluruh data pengunjung.

Fitur:
- Menampilkan seluruh riwayat kunjungan.
- Menampilkan foto thumbnail.
- Menampilkan nama dan asal.
- Menampilkan waktu kunjungan.
- Melihat detail setiap pengunjung.
- Mengedit informasi pengunjung.
- Menghapus data pengunjung.
- Melakukan pencarian berdasarkan nama.
- Filter berdasarkan tanggal kunjungan.
- Filter berdasarkan alasan kunjungan.
- Filter berdasarkan sumber informasi.
- Pagination atau server-side data loading.

## 5.3. Visitor Detail

Ketika admin membuka salah satu pengunjung, tampilkan:
- Foto pengunjung.
- Nama lengkap.
- Asal.
- Koordinat lokasi.
- Informasi alamat hasil reverse geocoding jika tersedia.
- Akurasi lokasi.
- Waktu pengambilan lokasi.
- Waktu kunjungan.
- Alasan kunjungan.
- Sumber informasi.
- Timestamp pembuatan data.

Sediakan tautan untuk membuka koordinat pada layanan peta.

## 5.4. Gallery Management

Admin memiliki kontrol penuh terhadap foto yang ditampilkan di landing page.

Fitur:
- Upload gambar.
- Delete gambar.
- Reorder gambar.
- Mengatur gambar hero.
- Mengubah caption.
- Mengatur visibilitas gambar.
- Mengatur sumber gambar lokal atau online.

## 5.5. Content Management

Admin dapat mengubah konten landing page tanpa harus mengubah source code.

Pengaturan:
- Nama website.
- Deskripsi Kapao City.
- Hero heading.
- Subheading.
- CTA text.
- About section.
- Footer information.
- Kontak atau tautan media sosial.

## 5.6. Settings

Pengaturan sistem meliputi:
- Konfigurasi tema default.
- Konfigurasi galeri.
- Kategori alasan kunjungan.
- Kategori sumber informasi.
- Batas ukuran foto.
- Konfigurasi formulir.
- Informasi website.
- Manajemen administrator.

---

# 6. UI/UX DESIGN SYSTEM

## 6.1. Design Direction

Konsep utama:

**Material Design 3 × Liquid Glass × Organic Warm Green**

Karakter visual:
- Modern.
- Minimalis.
- Premium.
- Organik.
- Elegan.
- Futuristik tetapi tidak berlebihan.
- Berorientasi pada fotografi.

Hindari tampilan template dashboard generik dan penggunaan efek visual yang tidak memiliki fungsi.

## 6.2. Color Palette

### Dark Theme

| Token | Warna |
|---|---|
| Background | #101713 |
| Surface | #18221C |
| Surface Elevated | #202C24 |
| Primary | #A6C98A |
| Primary Container | #344C35 |
| Secondary | #D5C39B |
| Text Primary | #F1F2E9 |
| Text Secondary | #ADB8AA |
| Outline | #455347 |

### Light Theme

| Token | Warna |
|---|---|
| Background | #F5F5ED |
| Surface | #FFFFFF |
| Surface Elevated | #EBEFE5 |
| Primary | #526D3D |
| Primary Container | #DFE9D4 |
| Secondary | #927B52 |
| Text Primary | #1B251C |
| Text Secondary | #667164 |
| Outline | #C5CEC0 |

Warna dapat disempurnakan melalui implementasi design tokens.

## 6.3. Liquid Glass

Efek Liquid Glass digunakan pada elemen yang membutuhkan kedalaman visual:
- Backdrop blur.
- Saturation enhancement.
- Transparent surface.
- Gradient border.
- Inner highlight.
- Subtle reflection.
- Soft ambient shadow.
- SVG displacement filter untuk elemen tertentu.

Contoh penerapan:
- Floating navigation.
- Glass panel.
- Modal.
- Floating action button.
- Image overlay.
- Form container.
- Theme toggle.

Hindari menerapkan efek glass pada semua komponen. Gunakan hierarchy agar elemen penting tetap memiliki kontras dan keterbacaan yang baik.

## 6.4. Material Design 3

Terapkan prinsip M3:
- Dynamic color tokens.
- Elevated surfaces.
- Tonal hierarchy.
- Consistent spacing.
- Shape system.
- State layers.
- Accessible contrast.
- Responsive component behavior.

Komponen menggunakan prinsip Material Design 3, tetapi visual akhirnya tetap mengikuti identitas Kapao City.

## 6.5. Typography

Rekomendasi:
- Display: Plus Jakarta Sans.
- Body: Inter.

Karakter:
- Heading besar dengan hierarchy yang kuat.
- Body text mudah dibaca.
- Hindari terlalu banyak variasi font weight.
- Gunakan whitespace secara optimal.

## 6.6. Theme Toggle

Sediakan tombol toggle Dark Mode dan Light Mode.

Ketentuan:
- Perubahan tema berlangsung secara halus.
- Preferensi tema disimpan di localStorage.
- Sistem mendukung preferensi awal perangkat melalui `prefers-color-scheme`.
- Hindari flash tema yang salah saat halaman pertama kali dimuat.
- Pastikan seluruh komponen memiliki warna yang sesuai pada kedua tema.

---

# 7. MOTION & ANIMATION SYSTEM

## 7.1. GSAP + ScrollTrigger

Digunakan untuk animasi berbasis scroll:
- Heading muncul perkata ketika memasuki viewport.
- Section reveal.
- Image reveal.
- Parallax image.
- Staggered content.
- Scroll-based visual transitions.
- Pinning pada section tertentu jika memang meningkatkan storytelling.

Gunakan SplitType untuk memisahkan teks menjadi kata atau karakter sebelum dianimasikan.

Judul utama harus memiliki animasi word-by-word reveal yang halus.

## 7.2. Motion (Framer Motion)

Digunakan untuk micro-interactions:
- Hover animation.
- Tap feedback.
- Button interaction.
- Modal transition.
- Form state transition.
- Gallery interaction.
- Shared layout transitions.
- Spring animation.

## 7.3. Lenis Smooth Scroll

- Integrasi dengan GSAP ScrollTrigger.
- Sinkronisasi scroll events.
- Mendukung touch scrolling.
- Tidak menyebabkan konflik dengan native browser scrolling.
- Menghormati preferensi reduced motion.

## 7.4. Animation Principles

- Hindari animasi yang terlalu lambat.
- Hindari animasi yang mengganggu proses pengisian formulir.
- Gunakan easing yang organik.
- Hindari animasi berlebihan pada elemen kecil.
- Prioritaskan performa.
- Sediakan alternatif untuk pengguna yang mengaktifkan reduced motion.

---

# 8. TECHNICAL ARCHITECTURE

## 8.1. Frontend

| Teknologi | Fungsi |
|---|---|
| Next.js App Router | Framework utama |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| Radix UI | Accessible UI primitives |
| shadcn/ui | Base component system |
| Motion | Micro-interactions |
| GSAP | Advanced animation |
| ScrollTrigger | Scroll animation |
| SplitType | Text splitting |
| Lenis | Smooth scrolling |
| Lucide React | Icon system |

## 8.2. Backend

| Teknologi | Fungsi |
|---|---|
| Next.js Server Actions | Server-side mutations |
| Route Handlers | API endpoints |
| Zod | Input validation |
| Drizzle ORM | Database ORM |
| Neon PostgreSQL | Database |

## 8.3. Storage

Gunakan Cloudinary atau UploadThing untuk penyimpanan gambar.

Ketentuan:
- Foto tidak disimpan permanen di filesystem Vercel.
- Simpan URL dan metadata gambar pada database.
- Validasi MIME type dan ukuran file.
- Batasi akses pengelolaan file.
- Sediakan mekanisme penghapusan file ketika data terkait dihapus.

## 8.4. Deployment

Target deployment:
- Vercel untuk aplikasi.
- Neon untuk PostgreSQL.
- Cloudinary untuk image storage.

Seluruh konfigurasi sensitif menggunakan environment variables.

---

# 9. DATABASE DESIGN

Gunakan PostgreSQL dengan struktur relasional.

Tabel utama:

## 9.1. admins
- id
- name
- email
- password_hash
- role
- created_at
- updated_at

## 9.2. visitors
- id
- name
- origin
- photo_url
- photo_public_id
- latitude
- longitude
- location_accuracy
- location_captured_at
- visit_purpose_id
- referral_source_id
- other_purpose
- other_referral
- visited_at
- consent_at
- created_at
- updated_at

## 9.3. visit_purposes
- id
- name
- is_active
- created_at

## 9.4. referral_sources
- id
- name
- is_active
- created_at

## 9.5. gallery_images
- id
- image_url
- storage_public_id
- title
- caption
- display_order
- is_hero
- is_active
- created_at
- updated_at

## 9.6. site_settings
- id
- setting_key
- setting_value
- updated_at

## 9.7. audit_logs
- id
- admin_id
- action
- entity_type
- entity_id
- metadata
- created_at

Audit logs digunakan untuk mencatat aktivitas penting administrator seperti penghapusan, perubahan data, dan perubahan konfigurasi.

---

# 10. SECURITY & PRIVACY

1. Seluruh dashboard admin wajib menggunakan autentikasi.
2. Terapkan Role-Based Access Control (RBAC).
3. Password admin harus di-hash menggunakan algoritma yang aman.
4. Validasi seluruh input menggunakan Zod di sisi server.
5. Jangan mempercayai validasi frontend sebagai satu-satunya perlindungan.
6. Batasi akses endpoint data pengunjung.
7. Jangan menyediakan endpoint publik untuk mengambil seluruh riwayat pengunjung.
8. Terapkan rate limiting pada pengiriman formulir.
9. Gunakan CAPTCHA atau mekanisme anti-spam apabila diperlukan.
10. Lindungi endpoint upload gambar.
11. Gunakan HTTPS.
12. Jangan menyimpan API secret di frontend.
13. Lindungi sesi admin menggunakan cookie HttpOnly, Secure, dan konfigurasi SameSite yang sesuai.
14. Catat aktivitas sensitif administrator melalui audit logs.

### Privacy

- Jelaskan tujuan pengumpulan data.
- Minta persetujuan sebelum pengiriman.
- Jangan menampilkan foto atau lokasi pengunjung secara publik.
- Batasi akses hanya untuk administrator berwenang.
- Sediakan kebijakan retensi dan penghapusan data.
- Hindari menyimpan informasi lokasi lebih presisi daripada yang diperlukan.

---

# 11. RESPONSIVE DESIGN

### Mobile
- Mobile-first layout.
- Hero image memenuhi area visual secara proporsional.
- Floating navigation yang tidak mengganggu.
- Form menggunakan layout satu kolom.
- Tombol memiliki touch target yang memadai.
- Kamera dapat diakses langsung melalui perangkat.
- Glass effect disesuaikan dengan keterbatasan performa perangkat.

### Tablet
- Layout adaptif.
- Galeri menggunakan grid responsif.
- Spacing dan typography menyesuaikan ukuran layar.

### Desktop
- Hero visual lebih luas.
- Gallery menggunakan layout editorial.
- Animasi scroll lebih kompleks.
- Dashboard memanfaatkan ruang layar dengan optimal.

Breakpoints mengikuti standar responsive Tailwind CSS.

---

# 12. PERFORMANCE REQUIREMENTS

Target performa:
- Lighthouse Performance: minimal 90 pada kondisi pengujian yang representatif.
- Lighthouse Accessibility: minimal 90.
- Lighthouse Best Practices: minimal 90.
- Lighthouse SEO: minimal 90.

Optimasi:
- Gunakan Next.js Image Optimization.
- Lazy loading pada gambar di luar viewport.
- Hindari penggunaan gambar berukuran berlebihan.
- Dynamic import untuk library animasi yang tidak diperlukan pada initial load.
- Gunakan server-side pagination pada riwayat pengunjung.
- Optimalkan database query.
- Hindari layout shift.
- Gunakan font optimization.
- Kurangi penggunaan SVG filter berat pada perangkat mobile.

---

# 13. USER FLOW

## 13.1. Guest Flow

1. Pengunjung membuka website Kapao City.
2. Pengunjung melihat hero section dan galeri foto.
3. Pengunjung menekan tombol Guestbook.
4. Sistem menampilkan formulir.
5. Pengunjung mengisi nama.
6. Pengunjung mengisi asal.
7. Pengunjung memberikan izin lokasi.
8. Sistem mengambil lokasi terkini.
9. Pengunjung mengambil atau mengunggah foto.
10. Pengunjung memilih alasan kunjungan.
11. Pengunjung memilih sumber informasi.
12. Pengunjung menyetujui kebijakan penggunaan data.
13. Pengunjung memeriksa data.
14. Pengunjung mengirimkan formulir.
15. Sistem menyimpan data.
16. Pengunjung mendapatkan konfirmasi keberhasilan.

## 13.2. Admin Flow

1. Admin membuka halaman login.
2. Admin memasukkan kredensial.
3. Sistem memvalidasi autentikasi.
4. Admin diarahkan ke dashboard.
5. Admin melihat statistik kunjungan.
6. Admin membuka halaman Visitor Management.
7. Admin dapat melihat, mencari, memfilter, mengedit, dan menghapus data.
8. Admin dapat mengelola konten dan galeri.
9. Admin dapat mengatur konfigurasi sistem.

---

# 14. ERROR HANDLING

Sistem harus menyediakan penanganan kondisi berikut:
- Koneksi internet terputus.
- Lokasi tidak dapat diperoleh.
- Izin kamera ditolak.
- Izin lokasi ditolak.
- Foto gagal diunggah.
- Format foto tidak didukung.
- Ukuran foto melebihi batas.
- Formulir tidak lengkap.
- Database mengalami gangguan.
- Session admin kedaluwarsa.
- Pengunjung mengirimkan formulir berulang.

Gunakan pesan error yang informatif, bukan hanya menampilkan kode error teknis.

---

# 15. ACCEPTANCE CRITERIA

### Public Website
- [ ] Landing page dapat diakses tanpa login.
- [ ] Hero section menampilkan foto Kapao City.
- [ ] Foto dapat dikelola melalui admin.
- [ ] Mendukung sumber gambar lokal dan online.
- [ ] Dark dan light theme berfungsi.
- [ ] Website responsif di mobile dan desktop.
- [ ] Animasi GSAP dan ScrollTrigger berjalan.
- [ ] Smooth scroll Lenis berfungsi.
- [ ] Animasi Motion berjalan pada interaksi.

### Guestbook
- [ ] Guest dapat mengirim formulir tanpa akun.
- [ ] Nama wajib diisi.
- [ ] Asal wajib diisi.
- [ ] Lokasi aktual wajib diperoleh.
- [ ] Foto wajib diunggah.
- [ ] Alasan kunjungan wajib diisi.
- [ ] Sumber informasi wajib dipilih.
- [ ] Data tersimpan di database.
- [ ] Guest menerima konfirmasi keberhasilan.
- [ ] Guest tidak dapat melihat riwayat kunjungan.

### Admin
- [ ] Login admin berfungsi.
- [ ] Dashboard terlindungi autentikasi.
- [ ] Admin dapat melihat seluruh riwayat.
- [ ] Admin dapat melihat detail pengunjung.
- [ ] Admin dapat mengedit data.
- [ ] Admin dapat menghapus data.
- [ ] Admin dapat mencari dan memfilter data.
- [ ] Admin dapat mengelola galeri.
- [ ] Admin dapat mengelola konten.
- [ ] Admin dapat mengelola kategori formulir.
- [ ] Admin dapat mengatur konfigurasi sistem.

### Security
- [ ] Tidak ada akses publik ke riwayat pengunjung.
- [ ] Validasi backend berjalan.
- [ ] Endpoint sensitif terlindungi.
- [ ] Upload gambar tervalidasi.
- [ ] Informasi sensitif tidak terekspos di frontend.

---

# 16. DEVELOPMENT PRIORITIES

### Phase 1 — Foundation
- Setup Next.js.
- Setup TypeScript.
- Setup Tailwind CSS.
- Setup design tokens.
- Setup database.
- Setup autentikasi admin.
- Setup image storage.

### Phase 2 — Public Website
- Landing page.
- Hero showcase.
- Gallery.
- About section.
- Responsive navigation.
- Dark/light theme.

### Phase 3 — Guestbook System
- Form pengunjung.
- Geolocation.
- Camera integration.
- Image upload.
- Form validation.
- Database integration.
- Success state.

### Phase 4 — Admin Dashboard
- Dashboard overview.
- Visitor management.
- Visitor detail.
- CRUD operations.
- Gallery management.
- Content management.
- System settings.

### Phase 5 — Motion & Polish
- GSAP.
- ScrollTrigger.
- SplitType.
- Motion.
- Lenis.
- Liquid Glass refinement.
- Responsive animation optimization.

### Phase 6 — Testing & Deployment
- Functional testing.
- Responsive testing.
- Security testing.
- Performance testing.
- Production deployment.
- Environment configuration.

---

# 17. FINAL DESIGN & DEVELOPMENT DIRECTIVES

Instruksi penting untuk AI developer:

1. Jangan membuat desain seperti template SaaS dashboard generik.
2. Jangan menggunakan efek Liquid Glass secara berlebihan.
3. Prioritaskan fotografi sebagai identitas utama landing page.
4. Gunakan whitespace dan visual hierarchy secara konsisten.
5. Pastikan setiap elemen memiliki fungsi yang jelas.
6. Hindari penggunaan gradient berlebihan.
7. Hindari terlalu banyak card dengan bentuk dan struktur yang sama.
8. Gunakan animasi yang terasa natural dan memiliki tujuan.
9. Jangan mengorbankan performa demi efek visual.
10. Jangan membuat data dummy seolah-olah merupakan data asli.
11. Pastikan seluruh fungsi CRUD benar-benar terhubung dengan database.
12. Pisahkan komponen frontend, business logic, dan database layer.
13. Terapkan clean architecture dan reusable components.
14. Pastikan sistem dapat di-deploy langsung ke Vercel.
15. Jangan mengekspos data pengunjung kepada pengguna publik.

**Final Product Vision:**

Kapao City Digital Guestbook harus terasa seperti sebuah digital experience yang dirancang secara profesional, bukan sekadar formulir buku tamu yang dipindahkan ke website.

Landing page harus memberikan kesan visual yang kuat melalui fotografi, tipografi, dan motion design. Sementara itu, proses pencatatan kunjungan harus sederhana, cepat, dan intuitif.

Di sisi administratif, seluruh data harus tersusun rapi, aman, mudah dicari, dan dapat dikelola secara mandiri tanpa perlu mengubah source code.

**Prioritas utama: Visual Excellence, User Experience, Data Integrity, Security, dan Performance.**
