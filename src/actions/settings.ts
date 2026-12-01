"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  siteSettings,
  visitPurposes,
  referralSources,
  admins,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  requireAdminForAction,
  requireSuperAdminForAction,
} from "@/lib/auth/guard";
import {
  systemSettingsSchema,
  taxonomyItemSchema,
} from "@/lib/validations/admin";
import { createAdminSchema } from "@/lib/validations/auth";
import { hashPassword } from "@/lib/auth/password";
import { recordAuditLog } from "@/services/audit.service";
import type { ActionResult } from "@/lib/utils";

export async function updateSystemSettingsAction(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();

  const parsed = systemSettingsSchema.safeParse({
    default_theme: formData.get("default_theme"),
    max_visitor_photo_mb: formData.get("max_visitor_photo_mb"),
    max_gallery_image_mb: formData.get("max_gallery_image_mb"),
    retention_days: formData.get("retention_days"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Konfigurasi sistem tidak valid.",
      },
    };
  }

  for (const [settingKey, settingValue] of Object.entries(parsed.data)) {
    await db
      .insert(siteSettings)
      .values({ settingKey, settingValue, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.settingKey,
        set: { settingValue, updatedAt: new Date() },
      });
  }

  await recordAuditLog({
    adminId: session.sub,
    action: "UPDATE_SYSTEM_SETTINGS",
    entityType: "site_settings",
    metadata: parsed.data,
  });

  revalidatePath("/");
  revalidatePath("/admin/settings");

  return { success: true, data: undefined };
}

export async function createVisitPurposeAction(name: string): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  const parsed = taxonomyItemSchema.safeParse({ name });
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0].message },
    };
  }

  try {
    const [created] = await db
      .insert(visitPurposes)
      .values({ name: parsed.data.name, isActive: true })
      .returning({ id: visitPurposes.id });

    await recordAuditLog({
      adminId: session.sub,
      action: "CREATE_VISIT_PURPOSE",
      entityType: "visit_purpose",
      entityId: created.id,
      metadata: { name: parsed.data.name },
    });

    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: { code: "DUPLICATE", message: "Kategori alasan kunjungan tersebut sudah ada." },
    };
  }
}

export async function toggleVisitPurposeAction(
  id: string,
  isActive: boolean
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  await db
    .update(visitPurposes)
    .set({ isActive })
    .where(eq(visitPurposes.id, id));

  await recordAuditLog({
    adminId: session.sub,
    action: "TOGGLE_VISIT_PURPOSE",
    entityType: "visit_purpose",
    entityId: id,
    metadata: { isActive },
  });

  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { success: true, data: undefined };
}

export async function createReferralSourceAction(name: string): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  const parsed = taxonomyItemSchema.safeParse({ name });
  if (!parsed.success) {
    return {
      success: false,
      error: { code: "VALIDATION_ERROR", message: parsed.error.issues[0].message },
    };
  }

  try {
    const [created] = await db
      .insert(referralSources)
      .values({ name: parsed.data.name, isActive: true })
      .returning({ id: referralSources.id });

    await recordAuditLog({
      adminId: session.sub,
      action: "CREATE_REFERRAL_SOURCE",
      entityType: "referral_source",
      entityId: created.id,
      metadata: { name: parsed.data.name },
    });

    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: { code: "DUPLICATE", message: "Sumber informasi tersebut sudah ada." },
    };
  }
}

export async function toggleReferralSourceAction(
  id: string,
  isActive: boolean
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  await db
    .update(referralSources)
    .set({ isActive })
    .where(eq(referralSources.id, id));

  await recordAuditLog({
    adminId: session.sub,
    action: "TOGGLE_REFERRAL_SOURCE",
    entityType: "referral_source",
    entityId: id,
    metadata: { isActive },
  });

  revalidatePath("/");
  revalidatePath("/admin/settings");
  return { success: true, data: undefined };
}

export async function createAdminUserAction(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await requireSuperAdminForAction();

  const parsed = createAdminSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role") || "admin",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Data akun admin tidak valid.",
      },
    };
  }

  const passwordHash = await hashPassword(parsed.data.password);

  try {
    const [created] = await db
      .insert(admins)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: parsed.data.role,
      })
      .returning({ id: admins.id });

    await recordAuditLog({
      adminId: session.sub,
      action: "CREATE_ADMIN_USER",
      entityType: "admin",
      entityId: created.id,
      metadata: { email: parsed.data.email, role: parsed.data.role },
    });

    revalidatePath("/admin/users");
    return { success: true, data: undefined };
  } catch {
    return {
      success: false,
      error: {
        code: "EMAIL_EXISTS",
        message: "Email administrator sudah terdaftar.",
      },
    };
  }
}
