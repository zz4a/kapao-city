import "server-only";
import { cache } from "react";
import { db, siteSettings } from "@/db";
import type { z } from "zod";
import type { contentSchema } from "@/lib/validations";
import { env } from "@/lib/env";

export type ContentSettings = z.infer<typeof contentSchema>;
export type Preferences = {
  defaultTheme: "system" | "light" | "dark";
  galleryLayout: "editorial" | "grid";
  maxVisitorPhotoMb: number;
  maxGalleryImageMb: number;
  retentionDays: number;
};
export type SiteSettings = { content: ContentSettings; preferences: Preferences };

export const DEFAULT_CONTENT: ContentSettings = {
  siteName: "Kapao City",
  description: "Buku tamu digital Kapao City. Catat kunjunganmu tanpa perlu membuat akun.",
  heroHeading: "Selamat datang di Kapao City",
  heroSubheading: "Setiap kunjungan adalah bagian dari cerita kota ini. Tinggalkan jejakmu di buku tamu digital kami.",
  ctaText: "Isi buku tamu",
  aboutTitle: "Tentang Kapao City",
  aboutBody:
    "Kapao City menyambut setiap tamu yang datang. Buku tamu digital ini menggantikan lembar kertas dengan cara yang lebih cepat: isi nama, foto, dan alasan kunjunganmu, lalu kunjunganmu tercatat dengan rapi.\n\nData kunjungan hanya dapat dilihat oleh pengelola Kapao City dan digunakan untuk keperluan dokumentasi internal.",
  footerText: "Data kunjungan hanya digunakan untuk dokumentasi internal Kapao City dan tidak ditampilkan kepada publik.",
  contactEmail: "",
  instagram: "",
  tiktok: "",
  facebook: "",
  website: "",
};

export function defaultPreferences(): Preferences {
  let v = 4;
  let g = 4;
  try {
    v = Math.min(env().MAX_VISITOR_PHOTO_MB, 4);
    g = Math.min(env().MAX_GALLERY_IMAGE_MB, 4);
  } catch {
    /* env belum lengkap saat build */
  }
  return { defaultTheme: "system", galleryLayout: "editorial", maxVisitorPhotoMb: v, maxGalleryImageMb: g, retentionDays: 365 };
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.settingKey, r.settingValue as Record<string, unknown>]));
  return {
    content: { ...DEFAULT_CONTENT, ...(map.get("content") ?? {}) } as ContentSettings,
    preferences: { ...defaultPreferences(), ...(map.get("preferences") ?? {}) } as Preferences,
  };
});

export async function saveSetting(key: "content" | "preferences", value: unknown) {
  await db
    .insert(siteSettings)
    .values({ settingKey: key, settingValue: value })
    .onConflictDoUpdate({ target: siteSettings.settingKey, set: { settingValue: value, updatedAt: new Date() } });
}
