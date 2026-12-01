"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { visitors } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminForAction } from "@/lib/auth/guard";
import { updateVisitorSchema } from "@/lib/validations/admin";
import { deleteVisitorById } from "@/services/visitor.service";
import { recordAuditLog } from "@/services/audit.service";
import type { ActionResult } from "@/lib/utils";

export async function updateVisitorAction(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();

  const parsed = updateVisitorSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    origin: formData.get("origin"),
    visitPurposeId: formData.get("visitPurposeId"),
    otherPurpose: formData.get("otherPurpose") || null,
    referralSourceId: formData.get("referralSourceId"),
    otherReferral: formData.get("otherReferral") || null,
    visitedAt: formData.get("visitedAt"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Data pembaruan tidak valid.",
      },
    };
  }

  const visitedDate = new Date(parsed.data.visitedAt);
  if (Number.isNaN(visitedDate.getTime())) {
    return {
      success: false,
      error: {
        code: "INVALID_DATE",
        message: "Format waktu kunjungan tidak valid.",
      },
    };
  }

  await db
    .update(visitors)
    .set({
      name: parsed.data.name,
      origin: parsed.data.origin,
      visitPurposeId: parsed.data.visitPurposeId,
      otherPurpose: parsed.data.otherPurpose || null,
      referralSourceId: parsed.data.referralSourceId,
      otherReferral: parsed.data.otherReferral || null,
      visitedAt: visitedDate,
      updatedAt: new Date(),
    })
    .where(eq(visitors.id, parsed.data.id));

  await recordAuditLog({
    adminId: session.sub,
    action: "UPDATE_VISITOR",
    entityType: "visitor",
    entityId: parsed.data.id,
    metadata: { name: parsed.data.name, origin: parsed.data.origin },
  });

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/visitors");
  revalidatePath(`/admin/visitors/${parsed.data.id}`);

  return { success: true, data: undefined };
}

export async function deleteVisitorAction(visitorId: string): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  if (!visitorId) {
    return {
      success: false,
      error: { code: "INVALID_ID", message: "ID pengunjung tidak valid." },
    };
  }

  const deleted = await deleteVisitorById(visitorId, session.sub);
  if (!deleted) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Data pengunjung tidak ditemukan." },
    };
  }

  revalidatePath("/admin/dashboard");
  revalidatePath("/admin/visitors");

  return { success: true, data: undefined };
}
