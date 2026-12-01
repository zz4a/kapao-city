import "server-only";
import { db } from "@/db";
import { visitors, visitPurposes, referralSources } from "@/db/schema";
import { and, count, desc, eq, gte, ilike, lte } from "drizzle-orm";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { recordAuditLog } from "./audit.service";

export interface VisitorListFilter {
  page?: number;
  pageSize?: number;
  search?: string;
  purposeId?: string;
  referralId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface VisitorWithRelations {
  id: string;
  name: string;
  origin: string;
  photoUrl: string;
  photoPublicId: string;
  latitude: number;
  longitude: number;
  locationAccuracy: number | null;
  locationCapturedAt: Date;
  visitPurposeId: string;
  visitPurposeName: string;
  otherPurpose: string | null;
  referralSourceId: string;
  referralSourceName: string;
  otherReferral: string | null;
  visitedAt: Date;
  consentAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

function buildVisitorWhereClauses(filter: VisitorListFilter) {
  const clauses = [];

  if (filter.search && filter.search.trim()) {
    clauses.push(ilike(visitors.name, `%${filter.search.trim()}%`));
  }
  if (filter.purposeId) {
    clauses.push(eq(visitors.visitPurposeId, filter.purposeId));
  }
  if (filter.referralId) {
    clauses.push(eq(visitors.referralSourceId, filter.referralId));
  }
  if (filter.dateFrom) {
    const start = new Date(`${filter.dateFrom}T00:00:00.000+07:00`);
    if (!Number.isNaN(start.getTime())) {
      clauses.push(gte(visitors.visitedAt, start));
    }
  }
  if (filter.dateTo) {
    const end = new Date(`${filter.dateTo}T23:59:59.999+07:00`);
    if (!Number.isNaN(end.getTime())) {
      clauses.push(lte(visitors.visitedAt, end));
    }
  }

  return clauses.length > 0 ? and(...clauses) : undefined;
}

export async function listVisitorsPaginated(filter: VisitorListFilter) {
  const page = Math.max(1, filter.page || 1);
  const pageSize = Math.min(100, Math.max(5, filter.pageSize || 15));
  const offset = (page - 1) * pageSize;
  const whereClause = buildVisitorWhereClauses(filter);

  const [{ total }] = await db
    .select({ total: count() })
    .from(visitors)
    .where(whereClause);

  const rows = await db
    .select({
      id: visitors.id,
      name: visitors.name,
      origin: visitors.origin,
      photoUrl: visitors.photoUrl,
      photoPublicId: visitors.photoPublicId,
      latitude: visitors.latitude,
      longitude: visitors.longitude,
      locationAccuracy: visitors.locationAccuracy,
      locationCapturedAt: visitors.locationCapturedAt,
      visitPurposeId: visitors.visitPurposeId,
      visitPurposeName: visitPurposes.name,
      otherPurpose: visitors.otherPurpose,
      referralSourceId: visitors.referralSourceId,
      referralSourceName: referralSources.name,
      otherReferral: visitors.otherReferral,
      visitedAt: visitors.visitedAt,
      consentAt: visitors.consentAt,
      createdAt: visitors.createdAt,
      updatedAt: visitors.updatedAt,
    })
    .from(visitors)
    .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
    .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
    .where(whereClause)
    .orderBy(desc(visitors.visitedAt))
    .limit(pageSize)
    .offset(offset);

  return {
    items: rows satisfies VisitorWithRelations[],
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function listAllVisitorsForExport(filter: VisitorListFilter) {
  const whereClause = buildVisitorWhereClauses(filter);
  return db
    .select({
      id: visitors.id,
      name: visitors.name,
      origin: visitors.origin,
      latitude: visitors.latitude,
      longitude: visitors.longitude,
      locationAccuracy: visitors.locationAccuracy,
      locationCapturedAt: visitors.locationCapturedAt,
      visitPurposeName: visitPurposes.name,
      otherPurpose: visitors.otherPurpose,
      referralSourceName: referralSources.name,
      otherReferral: visitors.otherReferral,
      visitedAt: visitors.visitedAt,
      consentAt: visitors.consentAt,
    })
    .from(visitors)
    .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
    .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
    .where(whereClause)
    .orderBy(desc(visitors.visitedAt))
    .limit(5000);
}

export async function getVisitorById(id: string): Promise<VisitorWithRelations | null> {
  const rows = await db
    .select({
      id: visitors.id,
      name: visitors.name,
      origin: visitors.origin,
      photoUrl: visitors.photoUrl,
      photoPublicId: visitors.photoPublicId,
      latitude: visitors.latitude,
      longitude: visitors.longitude,
      locationAccuracy: visitors.locationAccuracy,
      locationCapturedAt: visitors.locationCapturedAt,
      visitPurposeId: visitors.visitPurposeId,
      visitPurposeName: visitPurposes.name,
      otherPurpose: visitors.otherPurpose,
      referralSourceId: visitors.referralSourceId,
      referralSourceName: referralSources.name,
      otherReferral: visitors.otherReferral,
      visitedAt: visitors.visitedAt,
      consentAt: visitors.consentAt,
      createdAt: visitors.createdAt,
      updatedAt: visitors.updatedAt,
    })
    .from(visitors)
    .innerJoin(visitPurposes, eq(visitors.visitPurposeId, visitPurposes.id))
    .innerJoin(referralSources, eq(visitors.referralSourceId, referralSources.id))
    .where(eq(visitors.id, id))
    .limit(1);

  return rows[0] ?? null;
}

export async function deleteVisitorById(visitorId: string, adminId: string): Promise<boolean> {
  const existing = await getVisitorById(visitorId);
  if (!existing) return false;

  await db.delete(visitors).where(eq(visitors.id, visitorId));

  // Kompensasi penghapusan foto privat di Cloudinary
  if (existing.photoPublicId) {
    await deleteCloudinaryAsset(existing.photoPublicId, "authenticated");
  }

  await recordAuditLog({
    adminId,
    action: "DELETE_VISITOR",
    entityType: "visitor",
    entityId: visitorId,
    metadata: { name: existing.name, origin: existing.origin },
  });

  return true;
}
