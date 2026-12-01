import { z } from "zod";

const text = (label: string, max = 120) =>
  z
    .string({ error: `${label} wajib diisi.` })
    .trim()
    .min(1, `${label} wajib diisi.`)
    .max(max, `${label} maksimal ${max} karakter.`);

const optionalText = (max = 160) =>
  z
    .string()
    .trim()
    .max(max, `Maksimal ${max} karakter.`)
    .optional()
    .transform((v) => (v ? v : undefined));

const uuid = z.string().uuid("ID tidak valid.");

export const guestbookSchema = z.object({
  name: text("Nama", 100),
  origin: text("Asal", 120),
  visitPurposeId: uuid,
  referralSourceId: uuid,
  otherPurpose: optionalText(),
  otherReferral: optionalText(),
  latitude: z.coerce.number({ error: "Lokasi belum diperoleh." }).min(-90).max(90),
  longitude: z.coerce.number({ error: "Lokasi belum diperoleh." }).min(-180).max(180),
  accuracy: z.coerce.number().min(0).max(100000).optional(),
  capturedAt: z.string().datetime({ message: "Waktu lokasi tidak valid." }),
  consent: z.literal("true", { error: "Persetujuan penggunaan data wajib diberikan." }),
  submissionKey: z.string().min(16).max(64),
  website: z.string().max(0).optional(), // honeypot
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid."),
  password: z.string().min(1, "Password wajib diisi.").max(200),
});

export const visitorUpdateSchema = z.object({
  id: uuid,
  name: text("Nama", 100),
  origin: text("Asal", 120),
  visitPurposeId: uuid,
  referralSourceId: uuid,
  otherPurpose: optionalText(),
  otherReferral: optionalText(),
});

export const galleryUrlSchema = z.object({
  title: optionalText(120),
  caption: optionalText(400),
  url: z
    .string()
    .trim()
    .refine((v) => /^https:\/\//i.test(v) || /^\/[A-Za-z0-9_\-./]+$/.test(v), {
      message: "Gunakan URL https:// atau path aset lokal seperti /images/foto.jpg.",
    }),
});

export const galleryMetaSchema = z.object({
  id: uuid,
  focalX: z.coerce.number().int().min(0).max(100),
  focalY: z.coerce.number().int().min(0).max(100),
  title: optionalText(120),
  caption: optionalText(400),
});

export const contentSchema = z.object({
  siteName: text("Nama website", 60),
  description: text("Deskripsi", 300),
  heroHeading: text("Judul hero", 100),
  heroSubheading: text("Subjudul hero", 240),
  ctaText: text("Teks tombol", 40),
  aboutTitle: text("Judul tentang", 100),
  aboutBody: text("Isi tentang", 2000),
  footerText: text("Teks footer", 300),
  contactEmail: z.string().trim().email("Email tidak valid.").or(z.literal("")),
  instagram: z.string().trim().url("URL tidak valid.").or(z.literal("")),
  tiktok: z.string().trim().url("URL tidak valid.").or(z.literal("")),
  facebook: z.string().trim().url("URL tidak valid.").or(z.literal("")),
  website: z.string().trim().url("URL tidak valid.").or(z.literal("")),
});

export const settingsSchema = z.object({
  defaultTheme: z.enum(["system", "light", "dark"]),
  galleryLayout: z.enum(["editorial", "grid"]),
  maxVisitorPhotoMb: z.coerce.number().min(0.5).max(4),
  maxGalleryImageMb: z.coerce.number().min(0.5).max(4),
  retentionDays: z.coerce.number().int().min(30).max(3650),
});

export const taxonomySchema = z.object({
  name: text("Nama", 60),
  requiresDetail: z.coerce.boolean().optional(),
});

export const newAdminSchema = z.object({
  name: text("Nama", 80),
  email: z.string().trim().toLowerCase().email("Email tidak valid."),
  role: z.enum(["viewer", "admin", "superadmin"]),
  password: z.string().min(12, "Password minimal 12 karakter.").max(200),
});

export const passwordSchema = z.object({
  id: uuid,
  password: z.string().min(12, "Password minimal 12 karakter.").max(200),
});

export const visitorFilterSchema = z.object({
  q: z.string().trim().max(100).optional(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  purpose: uuid.optional(),
  referral: uuid.optional(),
  page: z.coerce.number().int().min(1).default(1),
});
export type VisitorFilter = z.infer<typeof visitorFilterSchema>;

export function fieldErrors(err: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[String(i.path[0] ?? "form")] ??= i.message;
  return out;
}
