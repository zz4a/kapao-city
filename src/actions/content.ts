"use server";

import { fail, ok, type FormState } from "@/lib/result";
import { contentSchema, fieldErrors } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guard";
import { safe } from "@/lib/auth/safe";
import { audit } from "@/services/audit.service";
import { saveSetting } from "@/services/settings.service";
import { refreshAll } from "./_helpers";

export async function saveContentAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const parsed = contentSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian.", fieldErrors(parsed.error));
    await saveSetting("content", parsed.data);
    await audit(admin.id, "content.update", "site_settings", "content");
    refreshAll();
    return ok(undefined, "Konten landing page disimpan.");
  });
}
