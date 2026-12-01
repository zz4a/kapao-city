import "server-only";
import bcrypt from "bcryptjs";
import { asc, count, eq } from "drizzle-orm";
import { admins, db, type AdminRole } from "@/db";

export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);

// Hash palsu (dibuat sekali) untuk menyamakan waktu respons saat email tidak ditemukan.
let dummy: string | undefined;
export const dummyHash = () => (dummy ??= bcrypt.hashSync("kapao-dummy-password", 12));

export const findAdminByEmail = async (email: string) =>
  (await db.select().from(admins).where(eq(admins.email, email)).limit(1))[0] ?? null;

export const listAdmins = () =>
  db.select({ id: admins.id, name: admins.name, email: admins.email, role: admins.role, createdAt: admins.createdAt }).from(admins).orderBy(asc(admins.createdAt));

export async function createAdmin(v: { name: string; email: string; role: AdminRole; password: string }) {
  const [row] = await db
    .insert(admins)
    .values({ name: v.name, email: v.email, role: v.role, passwordHash: await hashPassword(v.password) })
    .onConflictDoNothing({ target: admins.email })
    .returning({ id: admins.id });
  return row?.id ?? null;
}

export async function setAdminPassword(id: string, password: string) {
  await db.update(admins).set({ passwordHash: await hashPassword(password) }).where(eq(admins.id, id));
}

async function superadminCount() {
  const [{ n }] = await db.select({ n: count() }).from(admins).where(eq(admins.role, "superadmin"));
  return n;
}

export async function setAdminRole(id: string, role: AdminRole) {
  const [cur] = await db.select({ role: admins.role }).from(admins).where(eq(admins.id, id));
  if (cur?.role === "superadmin" && role !== "superadmin" && (await superadminCount()) <= 1) return false;
  await db.update(admins).set({ role }).where(eq(admins.id, id));
  return true;
}

export async function deleteAdmin(id: string) {
  const [cur] = await db.select({ role: admins.role }).from(admins).where(eq(admins.id, id));
  if (!cur) return false;
  if (cur.role === "superadmin" && (await superadminCount()) <= 1) return false;
  await db.delete(admins).where(eq(admins.id, id));
  return true;
}
