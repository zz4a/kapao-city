/* Seed aman & idempoten: admin pertama (dari env), pilihan formulir awal. Tidak membuat data kunjungan palsu. */
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import bcrypt from "bcryptjs";
import * as s from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL belum diatur (gunakan .env.local).");
const db = drizzle(neon(url), { schema: s });

const PURPOSES: [string, boolean][] = [
  ["Wisata / Rekreasi", false], ["Kunjungan Pribadi", false], ["Pendidikan", false],
  ["Pekerjaan / Bisnis", false], ["Acara / Kegiatan", false], ["Kunjungan Instansi", false], ["Lainnya", true],
];
const REFERRALS: [string, boolean][] = [
  ["Instagram", false], ["TikTok", false], ["Facebook", false], ["Google / Google Maps", false],
  ["Teman atau Keluarga", false], ["Rekomendasi Orang Lain", false], ["Media Massa", false],
  ["Melihat Langsung", false], ["Lainnya", true],
];

async function main() {
  await db.insert(s.visitPurposes).values(PURPOSES.map(([name, requiresDetail]) => ({ name, requiresDetail }))).onConflictDoNothing();
  await db.insert(s.referralSources).values(REFERRALS.map(([name, requiresDetail]) => ({ name, requiresDetail }))).onConflictDoNothing();

  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Administrator";
  if (!email || !password) {
    console.log("Pilihan formulir dibuat. SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD kosong, admin tidak dibuat.");
    return;
  }
  if (password.length < 12 || /ganti-dengan|password123/i.test(password))
    throw new Error("SEED_ADMIN_PASSWORD terlalu lemah / masih placeholder (minimal 12 karakter).");

  const res = await db
    .insert(s.admins)
    .values({ name, email, role: "superadmin", passwordHash: await bcrypt.hash(password, 12) })
    .onConflictDoNothing({ target: s.admins.email })
    .returning({ id: s.admins.id });
  console.log(res.length ? `Superadmin dibuat: ${email}` : `Admin ${email} sudah ada, dilewati.`);
}

main().catch((e) => { console.error(e); process.exit(1); });
