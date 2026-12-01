import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, admins, type AdminRole } from "@/db";
import { readSession } from "./session";

const RANK: Record<AdminRole, number> = { viewer: 1, admin: 2, superadmin: 3 };

export class AuthError extends Error {
  constructor(public code: "UNAUTHENTICATED" | "FORBIDDEN") {
    super(code);
  }
}

/** Admin saat ini dari sesi + database (role selalu diambil ulang dari DB). */
export const getCurrentAdmin = cache(async () => {
  const session = await readSession();
  if (!session) return null;
  const [row] = await db
    .select({ id: admins.id, name: admins.name, email: admins.email, role: admins.role })
    .from(admins)
    .where(eq(admins.id, session.sub))
    .limit(1);
  return row ?? null;
});

/** Untuk halaman: redirect ke login jika sesi tidak valid / role kurang. */
export async function requirePageAdmin(min: AdminRole = "viewer") {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login?expired=1");
  if (RANK[admin.role] < RANK[min]) redirect("/admin/dashboard");
  return admin;
}

/** Untuk Server Action / Route Handler: melempar AuthError. */
export async function requireAdmin(min: AdminRole = "viewer") {
  const admin = await getCurrentAdmin();
  if (!admin) throw new AuthError("UNAUTHENTICATED");
  if (RANK[admin.role] < RANK[min]) throw new AuthError("FORBIDDEN");
  return admin;
}
