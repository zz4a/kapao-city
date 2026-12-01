import "server-only";
import { db } from "@/db";
import {
  visitPurposes,
  referralSources,
  admins,
  auditLogs,
  type VisitPurpose,
  type ReferralSource,
} from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";

export async function listAllTaxonomies(): Promise<{
  purposes: VisitPurpose[];
  referrals: ReferralSource[];
}> {
  const [purposes, referrals] = await Promise.all([
    db.select().from(visitPurposes).orderBy(asc(visitPurposes.createdAt)),
    db.select().from(referralSources).orderBy(asc(referralSources.createdAt)),
  ]);
  return { purposes, referrals };
}

export async function listAdminsAndAuditLogs() {
  const [adminList, logs] = await Promise.all([
    db
      .select({
        id: admins.id,
        name: admins.name,
        email: admins.email,
        role: admins.role,
        createdAt: admins.createdAt,
      })
      .from(admins)
      .orderBy(asc(admins.createdAt)),
    db
      .select({
        id: auditLogs.id,
        action: auditLogs.action,
        entityType: auditLogs.entityType,
        entityId: auditLogs.entityId,
        metadata: auditLogs.metadata,
        createdAt: auditLogs.createdAt,
        adminName: admins.name,
        adminEmail: admins.email,
      })
      .from(auditLogs)
      .leftJoin(admins, eq(auditLogs.adminId, admins.id))
      .orderBy(desc(auditLogs.createdAt))
      .limit(30),
  ]);

  return { admins: adminList, logs };
}
