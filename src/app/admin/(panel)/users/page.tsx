import type { Metadata } from "next";
import { createAdminAction } from "@/actions/users";
import { PageHeader, Panel } from "@/components/admin/ui";
import { UserRow } from "@/components/admin/user-row";
import { ActionForm, Field, Input, Select } from "@/components/ui/action-form";
import { requirePageAdmin } from "@/lib/auth/guard";
import { listAdmins } from "@/services/admin.service";

export const metadata: Metadata = { title: "Administrator" };

export default async function UsersPage() {
  const me = await requirePageAdmin("superadmin");
  const users = await listAdmins();
  return (
    <>
      <PageHeader title="Administrator" description="Tidak ada pendaftaran publik. Hanya superadmin yang dapat menambah akun. viewer: hanya lihat · admin: kelola data · superadmin: kelola akun & retensi." />
      <div className="space-y-8">
        <Panel title="Akun"><ul className="divide-y divide-outline">{users.map((u) => <UserRow key={u.id} user={u} isSelf={u.id === me.id} />)}</ul></Panel>
        <Panel title="Tambah administrator">
          <ActionForm action={createAdminAction} submitLabel="Tambah akun" resetOnSuccess className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Nama"><Input name="name" maxLength={80} /></Field>
              <Field name="email" label="Email"><Input name="email" type="email" autoComplete="off" /></Field>
              <Field name="role" label="Role"><Select name="role" defaultValue="admin"><option value="viewer">viewer</option><option value="admin">admin</option><option value="superadmin">superadmin</option></Select></Field>
              <Field name="password" label="Password awal" hint="Minimal 12 karakter."><Input name="password" type="password" autoComplete="new-password" /></Field>
            </div>
          </ActionForm>
        </Panel>
      </div>
    </>
  );
}
