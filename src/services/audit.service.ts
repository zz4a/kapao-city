import "server-only";
import { db } from "@/db";
import { auditLogs } from "@/db/schema";

export async function recordAuditLog(params: {
  adminId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(auditLogs).values({
      adminId: params.adminId ?? null,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId ?? null,
      metadata: params.metadata ?? {},
    });
  } catch (err) {
    console.error("Gagal mencatat audit log:", err);
  }
}
