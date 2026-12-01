import { config } from "dotenv"; config({ path: ".env.local" }); config();
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import {
  admins,
  visitPurposes,
  referralSources,
  galleryImages,
  siteSettings,
} from "./schema";
import { count } from "drizzle-orm";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL tidak ditemukan di environment.");
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql);

  const adminName = process.env.ADMIN_SEED_NAME || "Administrator Kapao City";
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || "admin@kapaocity.id").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!adminPassword || adminPassword.length < 10) {
    throw new Error(
      "ADMIN_SEED_PASSWORD wajib diisi minimal 10 karakter sebelum menjalankan seed."
    );
  }

  if (
    process.env.NODE_ENV === "production" &&
    adminPassword === "GantiDenganPasswordKuat123!"
  ) {
    throw new Error(
      "Dilarang menggunakan password seed default di environment production!"
    );
  }

  console.log("Menjalankan seed data Kapao City...");

  // 1. Seed Super Admin
  const passwordHash = await bcrypt.hash(adminPassword, 12);
  await db
    .insert(admins)
    .values({
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: "super_admin",
    })
    .onConflictDoNothing({ target: admins.email });

  // 2. Seed Visit Purposes
  const defaultPurposes = [
    "Wisata / Rekreasi",
    "Kunjungan Pribadi",
    "Pendidikan",
    "Pekerjaan / Bisnis",
    "Acara / Kegiatan",
    "Kunjungan Instansi",
    "Lainnya",
  ];

  for (const name of defaultPurposes) {
    await db
      .insert(visitPurposes)
      .values({ name, isActive: true })
      .onConflictDoNothing({ target: visitPurposes.name });
  }

  // 3. Seed Referral Sources
  const defaultReferrals = [
    "Instagram",
    "TikTok",
    "Facebook",
    "Google / Google Maps",
    "Teman atau Keluarga",
    "Rekomendasi Orang Lain",
    "Media Massa",
    "Melihat Langsung",
    "Lainnya",
  ];

  for (const name of defaultReferrals) {
    await db
      .insert(referralSources)
      .values({ name, isActive: true })
      .onConflictDoNothing({ target: referralSources.name });
  }

  // 4. Seed Initial Showcase & Gallery Images (hanya jika tabel gallery_images kosong)
  const [{ total: existingGalleryCount }] = await db
    .select({ total: count() })
    .from(galleryImages);

  if (existingGalleryCount === 0) {
    await db.insert(galleryImages).values([
      {
        imageUrl: "/images/hero-kapao-1.svg",
        title: "Paviliun Utama Kapao City",
        caption:
          "Harmoni arsitektur ekologis dan lanskap hijau terbuka yang menyambut setiap langkah pengunjung.",
        displayOrder: 1,
        isHero: true,
        isActive: true,
      },
      {
        imageUrl: "/images/hero-kapao-2.svg",
        title: "Teras Kanopi & Jalur Botani",
        caption:
          "Ruang kontemplasi berudara segar dengan pencahayaan alami dan tata ruang ramah pejalan kaki.",
        displayOrder: 2,
        isHero: true,
        isActive: true,
      },
      {
        imageUrl: "/images/gallery-canopy.svg",
        title: "Koridor Hijau Timur",
        caption: "Koleksi vegetasi lokal terkurasi yang menjaga kesejukan mikro di kawasan Kapao City.",
        displayOrder: 3,
        isHero: false,
        isActive: true,
      },
      {
        imageUrl: "/images/gallery-pavilion.svg",
        title: "Galeri Kaca & Ruang Dialog",
        caption: "Fasilitas pertemuan komunitas, riset, dan pertukaran gagasan lintas disiplin.",
        displayOrder: 4,
        isHero: false,
        isActive: true,
      },
      {
        imageUrl: "/images/gallery-terrace.svg",
        title: "Teras Senja Kapao",
        caption: "Panorama perbukitan hijau saat cahaya sore menyentuh kontur taman berundak.",
        displayOrder: 5,
        isHero: false,
        isActive: true,
      },
      {
        imageUrl: "/images/gallery-trail.svg",
        title: "Lintasan Jelajah Alam",
        caption: "Jalur eksplorasi terpadu yang menghubungkan titik-titik edukasi dan ruang publik.",
        displayOrder: 6,
        isHero: false,
        isActive: true,
      },
    ]);
  }

  // 5. Seed Default Site Settings
  const defaultSettings: Record<string, unknown> = {
    website_name: "Kapao City",
    website_tagline: "Digital Guestbook & Living Sanctuary",
    description:
      "Ruang pertemuan antara arsitektur organik, keteduhan alam, dan dokumentasi jejak kunjungan yang bermakna.",
    hero_heading: "Setiap Kunjungan Adalah Bagian Dari Cerita Kapao City",
    hero_subheading:
      "Abadikan kehadiran Anda secara instan tanpa perlu membuat akun—terhubung dengan ruang, alam, dan arsip digital kami.",
    cta_text: "Catat Kunjungan Anda",
    about_title: "Tentang Kapao City",
    about_body:
      "Kapao City dirancang sebagai ruang hidup yang memadukan estetika hijau berkelanjutan dengan tata kelola modern. Melalui buku tamu digital ini, setiap kehadiran tamu didokumentasikan secara terstruktur untuk mendukung peningkatan kualitas layanan, riset kunjungan, dan pelestarian kawasan tanpa mengurangi kenyamanan privasi pengunjung.",
    about_highlights: [
      {
        label: "Registrasi Instan",
        detail: "Tanpa pembuatan akun atau kata sandi—cukup isi identitas singkat, foto, dan lokasi aktual.",
      },
      {
        label: "Privasi Terlindungi",
        detail: "Foto dan koordinat kunjungan disimpan secara privat dan hanya dapat diakses pengelola berwenang.",
      },
      {
        label: "Arsip Terstruktur",
        detail: "Mendukung pengelolaan kawasan berbasis data kunjungan aktual yang akurat.",
      },
    ],
    footer_address: "Kawasan Terpadu Kapao City, Indonesia",
    footer_contact: "halo@kapaocity.id",
    footer_instagram: "https://instagram.com",
    footer_tiktok: "https://tiktok.com",
    footer_website: "https://kapaocity.id",
    default_theme: "system",
    max_visitor_photo_mb: Number(process.env.MAX_VISITOR_PHOTO_MB || 8),
    max_gallery_image_mb: Number(process.env.MAX_GALLERY_IMAGE_MB || 12),
    retention_days: 365,
  };

  for (const [settingKey, settingValue] of Object.entries(defaultSettings)) {
    await db
      .insert(siteSettings)
      .values({ settingKey, settingValue })
      .onConflictDoNothing({ target: siteSettings.settingKey });
  }

  console.log(`Seed selesai. Admin siap digunakan: ${adminEmail}`);
}

main().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});
