import "server-only";
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET minimal 32 karakter."),
  ADMIN_SESSION_COOKIE: z.string().default("kapao_admin_session"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  MAX_VISITOR_PHOTO_MB: z.coerce.number().positive().default(4),
  MAX_GALLERY_IMAGE_MB: z.coerce.number().positive().default(4),
});

let cached: z.infer<typeof schema> | undefined;

/** Divalidasi saat pertama dipakai (bukan saat build) agar pesan error jelas. */
export function env() {
  if (!cached) {
    const parsed = schema.safeParse(process.env);
    if (!parsed.success) {
      const keys = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
      throw new Error(`Environment variable tidak valid: ${keys}`);
    }
    cached = parsed.data;
  }
  return cached;
}

/** Batas keras karena request body Vercel Functions ±4,5 MB. */
export const HARD_UPLOAD_LIMIT_MB = 4;
