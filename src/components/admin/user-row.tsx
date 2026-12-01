"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { changeRoleAction, deleteAdminAction, resetPasswordAction } from "@/actions/users";
import { ActionForm, Field, Input } from "@/components/ui/action-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import type { AdminRole } from "@/db/schema";

export function UserRow({ user, isSelf }: { user: { id: string; name: string; email: string; role: AdminRole }; isSelf: boolean }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1"><strong className="block truncate">{user.name}{isSelf ? " (Anda)" : ""}</strong><span className="text-sm text-muted">{user.email}</span></div>
        <select aria-label={`Role ${user.name}`} defaultValue={user.role} disabled={pending || isSelf} className="field !min-h-10 !w-auto !py-1.5"
          onChange={(e) => start(async () => { const r = await changeRoleAction(user.id, e.target.value as AdminRole); setErr(r.success ? null : r.error.message); if (r.success) router.refresh(); })}>
          <option value="viewer">viewer</option><option value="admin">admin</option><option value="superadmin">superadmin</option>
        </select>
        {!isSelf && <ConfirmButton action={deleteAdminAction.bind(null, user.id)} title={`Hapus ${user.name}?`} description="Akun ini tidak akan dapat masuk lagi.">Hapus</ConfirmButton>}
      </div>
      {err && <p role="alert" className="mt-2 text-xs text-danger">{err}</p>}
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted">Setel ulang password</summary>
        <ActionForm action={resetPasswordAction} submitLabel="Setel password" submitSize="sm" resetOnSuccess className="mt-3 max-w-sm">
          <input type="hidden" name="id" value={user.id} />
          <Field name="password" label="Password baru" hint="Minimal 12 karakter."><Input name="password" type="password" autoComplete="new-password" /></Field>
        </ActionForm>
      </details>
    </li>
  );
}
