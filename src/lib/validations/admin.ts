import { z } from "zod";

export const updateVisitorSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(160),
  origin: z.string().trim().min(2, "Asal minimal 2 karakter.").max(200),
  visitPurposeId: z.string().uuid("Pilih alasan kunjungan yang valid."),
  otherPurpose: z.string().trim().max(200).optional().nullable(),
  referralSourceId: z.string().uuid("Pilih sumber informasi yang valid."),
  otherReferral: z.string().trim().max(200).optional().nullable(),
  visitedAt: z.string().min(1, "Waktu kunjungan wajib diisi."),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2, "Judul gambar wajib diisi.").max(160),
  caption: z.string().trim().max(500).optional().nullable(),
  imageUrl: z.string().trim().optional().nullable(),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isHero: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const updateContentSchema = z.object({
  website_name: z.string().trim().min(2).max(120),
  website_tagline: z.string().trim().min(2).max(180),
  description: z.string().trim().min(10).max(600),
  hero_heading: z.string().trim().min(5).max(200),
  hero_subheading: z.string().trim().min(10).max(400),
  cta_text: z.string().trim().min(2).max(80),
  about_title: z.string().trim().min(2).max(160),
  about_body: z.string().trim().min(20).max(2000),
  footer_address: z.string().trim().min(3).max(250),
  footer_contact: z.string().trim().min(3).max(160),
  footer_instagram: z.string().trim().max(250).optional().default(""),
  footer_tiktok: z.string().trim().max(250).optional().default(""),
  footer_website: z.string().trim().max(250).optional().default(""),
});

export const systemSettingsSchema = z.object({
  default_theme: z.enum(["system", "light", "dark"]),
  max_visitor_photo_mb: z.coerce.number().min(1).max(25),
  max_gallery_image_mb: z.coerce.number().min(1).max(30),
  retention_days: z.coerce.number().int().min(30).max(3650),
});

export const taxonomyItemSchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter.").max(120),
});
