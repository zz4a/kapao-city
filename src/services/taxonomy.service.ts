import "server-only";
import { asc, count, eq } from "drizzle-orm";
import { db, referralSources, visitPurposes, visitors } from "@/db";

export type TaxonomyKind = "purpose" | "referral";

const table = (k: TaxonomyKind) => (k === "purpose" ? visitPurposes : referralSources);
const fk = (k: TaxonomyKind) => (k === "purpose" ? visitors.visitPurposeId : visitors.referralSourceId);

export async function listTaxonomy(kind: TaxonomyKind, activeOnly = false) {
  const t = table(kind);
  const q = db.select().from(t).orderBy(asc(t.createdAt));
  return activeOnly ? q.where(eq(t.isActive, true)) : q;
}

export async function createTaxonomy(kind: TaxonomyKind, name: string, requiresDetail: boolean) {
  await db.insert(table(kind)).values({ name, requiresDetail });
}

export async function updateTaxonomy(
  kind: TaxonomyKind,
  id: string,
  patch: Partial<{ name: string; requiresDetail: boolean; isActive: boolean }>,
) {
  const t = table(kind);
  await db.update(t).set(patch).where(eq(t.id, id));
}

/** Kategori yang sudah dipakai data kunjungan hanya dinonaktifkan agar riwayat tetap utuh. */
export async function removeTaxonomy(kind: TaxonomyKind, id: string) {
  const t = table(kind);
  const [{ n }] = await db.select({ n: count() }).from(visitors).where(eq(fk(kind), id));
  if (n > 0) {
    await db.update(t).set({ isActive: false }).where(eq(t.id, id));
    return { deleted: false as const, usedBy: n };
  }
  await db.delete(t).where(eq(t.id, id));
  return { deleted: true as const, usedBy: 0 };
}
