"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { requireAdminForAction } from "@/lib/auth/guard";
import { updateContentSchema } from "@/lib/validations/admin";
import { recordAuditLog } from "@/services/audit.service";
import type { ActionResult } from "@/lib/utils";

export async function updateSiteContentAction(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();

  const parsed = updateContentSchema.safeParse({
    website_name: formData.get("website_name"),
    website_tagline: formData.get("website_tagline"),
    description: formData.get("description"),
    hero_heading: formData.get("hero_heading"),
    hero_subheading: formData.get("hero_subheading"),
    cta_text: formData.get("cta_text"),
    about_title: formData.get("about_title"),
    about_body: formData.get("about_body"),
    footer_address: formData.get("footer_address"),
    footer_contact: formData.get("footer_contact"),
    footer_instagram: formData.get("footer_instagram") || "",
    footer_tiktok: formData.get("footer_tiktok") || "",
    footer_website: formData.get("footer_website") || "",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Konten landing page tidak valid.",
      },
    };
  }

  const entries = Object.entries(parsed.data);
  for (const [settingKey, settingValue] of entries) {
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
    action: "UPDATE_SITE_CONTENT",
    entityType: "site_settings",
    metadata: { updatedKeys: entries.map(([k]) => k) },
  });

  revalidatePath("/");
  revalidatePath("/admin/content");

  return { success: true, data: undefined };
}
