"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { eq } from "drizzle-orm";
import { adminLoginSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/auth/password";
import {
  clearAdminSessionCookie,
  setAdminSessionCookie,
  signAdminToken,
} from "@/lib/auth/session";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { recordAuditLog } from "@/services/audit.service";
import type { ActionResult } from "@/lib/utils";

export async function loginAdminAction(
  formData: FormData
): Promise<ActionResult<{ redirectTo: string }>> {
  const headersList = await headers();
  const ip = getClientIpFromHeaders(headersList);

  const rl = checkRateLimit(`admin-login:${ip}`, 6, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${rl.retryAfterSec} detik.`,
      },
    };
  }

  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Email atau kata sandi tidak valid.",
      },
    };
  }

  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, parsed.data.email))
    .limit(1);

  if (!admin) {
    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Email atau kata sandi administrator salah.",
      },
    };
  }

  const isPasswordMatch = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!isPasswordMatch) {
    return {
      success: false,
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Email atau kata sandi administrator salah.",
      },
    };
  }

  const role = admin.role === "super_admin" ? "super_admin" : "admin";
  const token = await signAdminToken({
    sub: admin.id,
    email: admin.email,
    name: admin.name,
    role,
  });

  await setAdminSessionCookie(token);
  await recordAuditLog({
    adminId: admin.id,
    action: "ADMIN_LOGIN",
    entityType: "admin",
    entityId: admin.id,
  });

  const nextParam = String(formData.get("next") || "");
  const safeRedirect =
    nextParam.startsWith("/admin") && !nextParam.startsWith("//")
      ? nextParam
      : "/admin/dashboard";

  return {
    success: true,
    data: { redirectTo: safeRedirect },
  };
}

export async function logoutAdminAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}
