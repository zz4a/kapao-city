import "server-only";
import { db, auditLogs } from "@/db";

export async function audit(
  adminId: string | null,
  action: string,
  entityType: string,
  entityId?: string | null,
  metadata?: Record<string, unknown>,
) {
  try {
    await db.insert(auditLogs).values({ adminId, action, entityType, entityId: entityId ?? null, metadata: metadata ?? null });
  } catch (e) {
    console.error("[audit] gagal mencatat", action, e);
  }
}
