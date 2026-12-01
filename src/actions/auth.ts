"use server";

import { redirect } from "next/navigation";
import { loginSchema, fieldErrors } from "@/lib/validations";
import { fail, type FormState } from "@/lib/result";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { createSession, destroySession } from "@/lib/auth/session";
import { getCurrentAdmin } from "@/lib/auth/guard";
import { dummyHash, findAdminByEmail, verifyPassword } from "@/services/admin.service";
import { audit } from "@/services/audit.service";

const GENERIC = "Email atau password salah.";

export async function loginAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian Anda.", fieldErrors(parsed.error));

  const { email, password } = parsed.data;
  const ip = await clientIp();
  const a = rateLimit(`login-ip:${ip}`, 15, 15 * 60_000);
  const b = rateLimit(`login-email:${email}`, 6, 15 * 60_000);
  if (!a.allowed || !b.allowed) {
    const wait = Math.ceil(Math.max(a.retryAfterSec, b.retryAfterSec) / 60);
    return fail("RATE_LIMIT", `Terlalu banyak percobaan masuk. Coba lagi dalam ${wait} menit.`);
  }

  let target = "/admin/dashboard";
  try {
    const admin = await findAdminByEmail(email);
    const valid = await verifyPassword(password, admin?.passwordHash ?? dummyHash());
    if (!admin || !valid) {
      await audit(admin?.id ?? null, "login.failed", "admin", admin?.id, { email, ip });
      return fail("INVALID_CREDENTIALS", GENERIC);
    }
    await createSession(admin.id, admin.role);
    await audit(admin.id, "login", "admin", admin.id, { ip });
  } catch (e) {
    console.error("[login]", e);
    return fail("SERVER_ERROR", "Server sedang bermasalah. Coba lagi sebentar lagi.");
  }

  const next = String(fd.get("next") ?? "");
  if (next.startsWith("/admin") && !next.startsWith("//") && !next.startsWith("/admin/login")) target = next;
  redirect(target);
}

export async function logoutAction() {
  const admin = await getCurrentAdmin();
  if (admin) await audit(admin.id, "logout", "admin", admin.id);
  await destroySession();
  redirect("/admin/login");
}
