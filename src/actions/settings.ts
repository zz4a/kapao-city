"use server";

import { fail, ok, type ActionResult, type FormState } from "@/lib/result";
import { fieldErrors, settingsSchema, taxonomySchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guard";
import { safe } from "@/lib/auth/safe";
import { audit } from "@/services/audit.service";
import { saveSetting, getSettings } from "@/services/settings.service";
import { createTaxonomy, removeTaxonomy, updateTaxonomy, type TaxonomyKind } from "@/services/taxonomy.service";
import { purgeOlderThan } from "@/services/visitor.service";
import { refreshAll, str } from "./_helpers";

export async function savePreferencesAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const parsed = settingsSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian.", fieldErrors(parsed.error));
    await saveSetting("preferences", parsed.data);
    await audit(admin.id, "settings.update", "site_settings", "preferences", parsed.data);
    refreshAll();
    return ok(undefined, "Pengaturan disimpan.");
  });
}

export async function addTaxonomyAction(kind: TaxonomyKind, _p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const parsed = taxonomySchema.safeParse({ name: str(fd, "name") });
    if (!parsed.success) return fail("VALIDATION", "Nama wajib diisi.", fieldErrors(parsed.error));
    try {
      await createTaxonomy(kind, parsed.data.name, fd.get("requiresDetail") === "on");
    } catch {
      return fail("DUPLICATE", "Nama tersebut sudah ada.");
    }
    await audit(admin.id, `${kind}.create`, kind, null, { name: parsed.data.name });
    refreshAll();
    return ok(undefined, "Pilihan ditambahkan.");
  });
}

export async function updateTaxonomyAction(
  kind: TaxonomyKind,
  id: string,
  patch: { name?: string; requiresDetail?: boolean; isActive?: boolean },
): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    if (patch.name !== undefined) {
      const p = taxonomySchema.safeParse({ name: patch.name });
      if (!p.success) return fail("VALIDATION", "Nama wajib diisi (maks. 60 karakter).");
      patch.name = p.data.name;
    }
    try {
      await updateTaxonomy(kind, id, patch);
    } catch {
      return fail("DUPLICATE", "Nama tersebut sudah ada.");
    }
    await audit(admin.id, `${kind}.update`, kind, id, patch);
    refreshAll();
    return ok(undefined, "Perubahan disimpan.");
  });
}

export async function removeTaxonomyAction(kind: TaxonomyKind, id: string): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const r = await removeTaxonomy(kind, id);
    await audit(admin.id, `${kind}.delete`, kind, id, r);
    refreshAll();
    return ok(
      undefined,
      r.deleted ? "Pilihan dihapus." : `Pilihan dipakai ${r.usedBy} kunjungan, jadi dinonaktifkan (riwayat tetap utuh).`,
    );
  });
}

/** Hapus kunjungan yang melewati masa retensi (beserta fotonya). */
export async function purgeExpiredAction(): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("superadmin");
    const { preferences } = await getSettings();
    const n = await purgeOlderThan(preferences.retentionDays);
    await audit(admin.id, "visitor.purge", "visitor", null, { days: preferences.retentionDays, deleted: n });
    refreshAll();
    return ok(undefined, `${n} data kunjungan melewati ${preferences.retentionDays} hari dihapus.`);
  });
}
