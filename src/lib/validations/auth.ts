import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z.string().min(6, "Kata sandi wajib diisi."),
});

export const createAdminSchema = z.object({
  name: z.string().trim().min(2, "Nama admin minimal 2 karakter.").max(120),
  email: z.string().trim().email("Format email tidak valid.").toLowerCase(),
  password: z
    .string()
    .min(10, "Kata sandi minimal 10 karakter.")
    .max(128),
  role: z.enum(["admin", "super_admin"]).default("admin"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, "Kata sandi saat ini wajib diisi."),
  newPassword: z.string().min(10, "Kata sandi baru minimal 10 karakter.").max(128),
});
