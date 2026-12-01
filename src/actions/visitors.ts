"use server";

import { fail, ok, type ActionResult, type FormState } from "@/lib/result";
import { fieldErrors, visitorUpdateSchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guard";
import { safe } from "@/lib/auth/safe";
import { audit } from "@/services/audit.service";
import { deleteVisitor, updateVisitor } from "@/services/visitor.service";
import { refreshAdmin } from "./_helpers";

export async function updateVisitorAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const parsed = visitorUpdateSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian.", fieldErrors(parsed.error));
    const { id, ...patch } = parsed.data;
    if (!(await updateVisitor(id, patch))) return fail("NOT_FOUND", "Data pengunjung tidak ditemukan.");
    await audit(admin.id, "visitor.update", "visitor", id, { fields: Object.keys(patch) });
    refreshAdmin();
    return ok(undefined, "Perubahan disimpan.");
  });
}

export async function deleteVisitorAction(id: string): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    if (!(await deleteVisitor(id))) return fail("NOT_FOUND", "Data pengunjung tidak ditemukan.");
    await audit(admin.id, "visitor.delete", "visitor", id);
    refreshAdmin();
    return ok(undefined, "Data kunjungan dihapus.");
  });
}
