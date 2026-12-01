import "server-only";
import { and, count, desc, eq, gte, ilike, lt, sql, type SQL } from "drizzle-orm";
import { db, referralSources, visitPurposes, visitors } from "@/db";
import type { VisitorFilter } from "@/lib/validations";
import { deleteImage } from "@/lib/cloudinary";

export const PAGE_SIZE = 20;
const TZ = "Asia/Jakarta";

function where(f: Partial<VisitorFilter>) {
  const c: SQL[] = [];
  if (f.q) c.push(ilike(visitors.name, `%${f.q.replace(/[\\%_]/g, "\\$&")}%`));
  if (f.from) c.push(gte(visitors.visitedAt, sql`((${f.from}::date)::timestamp AT TIME ZONE ${TZ})`));
  if (f.to) c.push(lt(visitors.visitedAt, sql`(((${f.to}::date + 1))::timestamp AT TIME ZONE ${TZ})`));
  if (f.purpose) c.push(eq(visitors.visitPurposeId, f.purpose));
  if (f.referral) c.push(eq(visitors.referralSourceId, f.referral));
  return c.length ? and(...c) : undefined;
}

const listColumns = {
  id: visitors.id,
  name: visitors.name,
  origin: visitors.origin,
  visitedAt: visitors.visitedAt,
  purpose: visitPurposes.name,
  referral: referralSources.name,
  otherPurpose: visitors.otherPurpose,
  otherReferral: visitors.otherReferral,
  latitude: visitors.latitude,
  longitude: visitors.longitude,
};

const joined = () =>
  db
    .select(listColumns)
    .from(visitors)
    .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
    .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id));

export async function listVisitors(f: VisitorFilter) {
  const w = where(f);
  const [rows, [{ total }]] = await Promise.all([
    joined().where(w).orderBy(desc(visitors.visitedAt)).limit(PAGE_SIZE).offset((f.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(visitors).where(w),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function exportVisitors(f: Partial<VisitorFilter>, limit = 20000) {
  return joined().where(where(f)).orderBy(desc(visitors.visitedAt)).limit(limit);
}

export async function getVisitor(id: string) {
  const [row] = await db
    .select({
      ...listColumns,
      photoPublicId: visitors.photoPublicId,
      visitPurposeId: visitors.visitPurposeId,
      referralSourceId: visitors.referralSourceId,
      accuracy: visitors.locationAccuracy,
      capturedAt: visitors.locationCapturedAt,
      consentAt: visitors.consentAt,
      createdAt: visitors.createdAt,
      updatedAt: visitors.updatedAt,
    })
    .from(visitors)
    .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
    .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
    .where(eq(visitors.id, id))
    .limit(1);
  return row ?? null;
}

export async function getVisitorPhotoId(id: string) {
  const [row] = await db.select({ p: visitors.photoPublicId }).from(visitors).where(eq(visitors.id, id)).limit(1);
  return row?.p ?? null;
}

export type NewVisitor = typeof visitors.$inferInsert;

export async function createVisitor(v: NewVisitor) {
  const res = await db.insert(visitors).values(v).onConflictDoNothing({ target: visitors.submissionKey }).returning({ id: visitors.id });
  return { created: res.length > 0 };
}

export async function updateVisitor(
  id: string,
  patch: Pick<NewVisitor, "name" | "origin" | "visitPurposeId" | "referralSourceId" | "otherPurpose" | "otherReferral">,
) {
  const res = await db
    .update(visitors)
    .set({ ...patch, otherPurpose: patch.otherPurpose ?? null, otherReferral: patch.otherReferral ?? null })
    .where(eq(visitors.id, id))
    .returning({ id: visitors.id });
  return res.length > 0;
}

export async function deleteVisitor(id: string) {
  const [row] = await db.delete(visitors).where(eq(visitors.id, id)).returning({ p: visitors.photoPublicId });
  if (!row) return false;
  await deleteImage(row.p, "visitor"); // kegagalan hapus file dicatat di log, tidak membatalkan penghapusan data
  return true;
}

export async function purgeOlderThan(days: number) {
  const cutoff = new Date(Date.now() - days * 86400_000);
  const rows = await db.delete(visitors).where(lt(visitors.visitedAt, cutoff)).returning({ p: visitors.photoPublicId });
  await Promise.all(rows.map((r) => deleteImage(r.p, "visitor")));
  return rows.length;
}
