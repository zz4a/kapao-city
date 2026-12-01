"use server";

import { fail, ok, type ActionResult, type FormState } from "@/lib/result";
import { fieldErrors, newAdminSchema, passwordSchema } from "@/lib/validations";
import { ADMIN_ROLES, type AdminRole } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/guard";
import { safe } from "@/lib/auth/safe";
import { audit } from "@/services/audit.service";
import { createAdmin, deleteAdmin, setAdminPassword, setAdminRole } from "@/services/admin.service";
import { refreshAdmin } from "./_helpers";

export async function createAdminAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const me = await requireAdmin("superadmin");
    const parsed = newAdminSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian.", fieldErrors(parsed.error));
    const id = await createAdmin(parsed.data);
    if (!id) return fail("DUPLICATE", "Email tersebut sudah terdaftar.", { email: "Sudah terdaftar." });
    await audit(me.id, "admin.create", "admin", id, { email: parsed.data.email, role: parsed.data.role });
    refreshAdmin();
    return ok(undefined, "Administrator ditambahkan.");
  });
}

export async function resetPasswordAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const me = await requireAdmin("superadmin");
    const parsed = passwordSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Password minimal 12 karakter.", fieldErrors(parsed.error));
    await setAdminPassword(parsed.data.id, parsed.data.password);
    await audit(me.id, "admin.password", "admin", parsed.data.id);
    return ok(undefined, "Password diperbarui.");
  });
}

export async function changeRoleAction(id: string, role: AdminRole): Promise<ActionResult> {
  return safe(async () => {
    const me = await requireAdmin("superadmin");
    if (!ADMIN_ROLES.includes(role)) return fail("VALIDATION", "Role tidak valid.");
    if (!(await setAdminRole(id, role))) return fail("LAST_SUPERADMIN", "Harus ada minimal satu superadmin.");
    await audit(me.id, "admin.role", "admin", id, { role });
    refreshAdmin();
    return ok(undefined, "Role diperbarui.");
  });
}

export async function deleteAdminAction(id: string): Promise<ActionResult> {
  return safe(async () => {
    const me = await requireAdmin("superadmin");
    if (me.id === id) return fail("SELF", "Anda tidak dapat menghapus akun sendiri.");
    if (!(await deleteAdmin(id))) return fail("LAST_SUPERADMIN", "Administrator tidak dapat dihapus.");
    await audit(me.id, "admin.delete", "admin", id);
    refreshAdmin();
    return ok(undefined, "Administrator dihapus.");
  });
}
