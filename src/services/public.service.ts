import "server-only";
import { db } from "@/db";
import {
  galleryImages,
  visitPurposes,
  referralSources,
  siteSettings,
  type GalleryImage,
  type VisitPurpose,
  type ReferralSource,
} from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export interface AboutHighlight {
  label: string;
  detail: string;
}

export interface SiteContentConfig {
  website_name: string;
  website_tagline: string;
  description: string;
  hero_heading: string;
  hero_subheading: string;
  cta_text: string;
  about_title: string;
  about_body: string;
  about_highlights: AboutHighlight[];
  footer_address: string;
  footer_contact: string;
  footer_instagram: string;
  footer_tiktok: string;
  footer_website: string;
  default_theme: "system" | "light" | "dark";
  max_visitor_photo_mb: number;
  max_gallery_image_mb: number;
  retention_days: number;
}

const FALLBACK_CONTENT: SiteContentConfig = {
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
    "Kapao City dirancang sebagai ruang hidup yang memadukan estetika hijau berkelanjutan dengan tata kelola modern. Melalui buku tamu digital ini, setiap kehadiran tamu didokumentasikan secara terstruktur untuk mendukung peningkatan kualitas layanan, riset kunjungan, dan pelestarian kawasan.",
  about_highlights: [
    {
      label: "Registrasi Instan",
      detail: "Tanpa pembuatan akun—cukup isi identitas singkat, foto, dan lokasi aktual.",
    },
    {
      label: "Privasi Terlindungi",
      detail: "Foto dan koordinat kunjungan disimpan secara privat dan hanya diakses pengelola berwenang.",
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

const FALLBACK_GALLERY: GalleryImage[] = [
  {
    id: "default-hero-1",
    imageUrl: "/images/hero-kapao-1.svg",
    storagePublicId: null,
    title: "Paviliun Utama Kapao City",
    caption: "Harmoni arsitektur ekologis dan lanskap hijau terbuka yang menyambut setiap pengunjung.",
    displayOrder: 1,
    isHero: true,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "default-hero-2",
    imageUrl: "/images/hero-kapao-2.svg",
    storagePublicId: null,
    title: "Teras Kanopi & Jalur Botani",
    caption: "Ruang kontemplasi berudara segar dengan pencahayaan alami dan tata ruang ramah pejalan kaki.",
    displayOrder: 2,
    isHero: true,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "default-gal-3",
    imageUrl: "/images/gallery-canopy.svg",
    storagePublicId: null,
    title: "Koridor Hijau Timur",
    caption: "Koleksi vegetasi lokal terkurasi yang menjaga kesejukan mikro di kawasan Kapao City.",
    displayOrder: 3,
    isHero: false,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "default-gal-4",
    imageUrl: "/images/gallery-pavilion.svg",
    storagePublicId: null,
    title: "Galeri Kaca & Ruang Dialog",
    caption: "Fasilitas pertemuan komunitas, riset, dan pertukaran gagasan lintas disiplin.",
    displayOrder: 4,
    isHero: false,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export async function getSiteSettingsMap(): Promise<SiteContentConfig> {
  try {
    const rows = await db.select().from(siteSettings);
    const map: Record<string, unknown> = {};
    for (const row of rows) {
      map[row.settingKey] = row.settingValue;
    }

    return {
      website_name:
        typeof map.website_name === "string" ? map.website_name : FALLBACK_CONTENT.website_name,
      website_tagline:
        typeof map.website_tagline === "string"
          ? map.website_tagline
          : FALLBACK_CONTENT.website_tagline,
      description:
        typeof map.description === "string" ? map.description : FALLBACK_CONTENT.description,
      hero_heading:
        typeof map.hero_heading === "string" ? map.hero_heading : FALLBACK_CONTENT.hero_heading,
      hero_subheading:
        typeof map.hero_subheading === "string"
          ? map.hero_subheading
          : FALLBACK_CONTENT.hero_subheading,
      cta_text: typeof map.cta_text === "string" ? map.cta_text : FALLBACK_CONTENT.cta_text,
      about_title:
        typeof map.about_title === "string" ? map.about_title : FALLBACK_CONTENT.about_title,
      about_body:
        typeof map.about_body === "string" ? map.about_body : FALLBACK_CONTENT.about_body,
      about_highlights: Array.isArray(map.about_highlights)
        ? (map.about_highlights as AboutHighlight[])
        : FALLBACK_CONTENT.about_highlights,
      footer_address:
        typeof map.footer_address === "string"
          ? map.footer_address
          : FALLBACK_CONTENT.footer_address,
      footer_contact:
        typeof map.footer_contact === "string"
          ? map.footer_contact
          : FALLBACK_CONTENT.footer_contact,
      footer_instagram:
        typeof map.footer_instagram === "string"
          ? map.footer_instagram
          : FALLBACK_CONTENT.footer_instagram,
      footer_tiktok:
        typeof map.footer_tiktok === "string"
          ? map.footer_tiktok
          : FALLBACK_CONTENT.footer_tiktok,
      footer_website:
        typeof map.footer_website === "string"
          ? map.footer_website
          : FALLBACK_CONTENT.footer_website,
      default_theme:
        map.default_theme === "light" || map.default_theme === "dark" || map.default_theme === "system"
          ? map.default_theme
          : FALLBACK_CONTENT.default_theme,
      max_visitor_photo_mb:
        typeof map.max_visitor_photo_mb === "number"
          ? map.max_visitor_photo_mb
          : FALLBACK_CONTENT.max_visitor_photo_mb,
      max_gallery_image_mb:
        typeof map.max_gallery_image_mb === "number"
          ? map.max_gallery_image_mb
          : FALLBACK_CONTENT.max_gallery_image_mb,
      retention_days:
        typeof map.retention_days === "number"
          ? map.retention_days
          : FALLBACK_CONTENT.retention_days,
    };
  } catch {
    return FALLBACK_CONTENT;
  }
}

export interface PublicLandingData {
  content: SiteContentConfig;
  heroImages: GalleryImage[];
  galleryImages: GalleryImage[];
  purposes: VisitPurpose[];
  referrals: ReferralSource[];
}

export async function getPublicLandingData(): Promise<PublicLandingData> {
  const content = await getSiteSettingsMap();

  let activeImages: GalleryImage[] = [];
  let activePurposes: VisitPurpose[] = [];
  let activeReferrals: ReferralSource[] = [];

  try {
    [activeImages, activePurposes, activeReferrals] = await Promise.all([
      db
        .select()
        .from(galleryImages)
        .where(eq(galleryImages.isActive, true))
        .orderBy(asc(galleryImages.displayOrder), asc(galleryImages.createdAt)),
      db
        .select()
        .from(visitPurposes)
        .where(eq(visitPurposes.isActive, true))
        .orderBy(asc(visitPurposes.createdAt)),
      db
        .select()
        .from(referralSources)
        .where(eq(referralSources.isActive, true))
        .orderBy(asc(referralSources.createdAt)),
    ]);
  } catch (err) {
    console.error("Gagal memuat data publik dari database:", err);
  }

  const imagesToUse = activeImages.length > 0 ? activeImages : FALLBACK_GALLERY;
  const heroImages = imagesToUse.filter((img) => img.isHero);
  const resolvedHero = heroImages.length > 0 ? heroImages : imagesToUse.slice(0, 2);

  return {
    content,
    heroImages: resolvedHero,
    galleryImages: imagesToUse,
    purposes: activePurposes,
    referrals: activeReferrals,
  };
}
