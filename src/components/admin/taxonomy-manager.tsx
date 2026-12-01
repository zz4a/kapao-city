"use client";

import { useState, useTransition } from "react";
import { Check, Loader2 } from "lucide-react";
import { addTaxonomyAction, removeTaxonomyAction, updateTaxonomyAction } from "@/actions/settings";
import { ActionForm, Field, Input } from "@/components/ui/action-form";
import { Button } from "@/components/ui/button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import type { TaxonomyKind } from "@/services/taxonomy.service";
import { useRouter } from "next/navigation";

type Item = { id: string; name: string; requiresDetail: boolean; isActive: boolean };

export function TaxonomyManager({ kind, items, canEdit, noun }: { kind: TaxonomyKind; items: Item[]; canEdit: boolean; noun: string }) {
  return (
    <div>
      <ul className="divide-y divide-outline">
        {items.map((it) => <Row key={it.id} kind={kind} item={it} canEdit={canEdit} />)}
        {items.length === 0 && <li className="py-3 text-sm text-muted">Belum ada pilihan.</li>}
      </ul>
      {canEdit && (
        <ActionForm action={addTaxonomyAction.bind(null, kind)} submitLabel={`Tambah ${noun}`} submitSize="sm" resetOnSuccess className="mt-6 border-t border-outline pt-6">
          <div className="flex flex-wrap items-end gap-4">
            <Field name="name" label={`Nama ${noun} baru`} className="min-w-52 flex-1"><Input name="name" maxLength={60} /></Field>
            <label className="flex h-12 items-center gap-2 text-sm"><input type="checkbox" name="requiresDetail" className="size-5 accent-[var(--primary)]" /> Minta detail tambahan</label>
          </div>
        </ActionForm>
      )}
    </div>
  );
}

function Row({ kind, item, canEdit }: { kind: TaxonomyKind; item: Item; canEdit: boolean }) {
  const [name, setName] = useState(item.name);
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);
  const router = useRouter();

  const run = (patch: Parameters<typeof updateTaxonomyAction>[2]) =>
    start(async () => {
      const r = await updateTaxonomyAction(kind, item.id, patch);
      setMsg(r.success ? null : r.error.message);
      if (r.success) router.refresh();
    });

  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      {canEdit ? (
        <input aria-label="Nama" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className="field !min-h-10 min-w-40 flex-1 !py-1.5" />
      ) : <span className="flex-1">{item.name}</span>}
      {item.requiresDetail && <span className="rounded-full bg-container px-2.5 py-1 text-xs font-medium text-on-container">Minta detail</span>}
      {!item.isActive && <span className="rounded-full bg-elevated px-2.5 py-1 text-xs">Nonaktif</span>}
      {canEdit && (
        <div className="flex flex-wrap items-center gap-1">
          {name.trim() !== item.name && (
            <Button size="sm" variant="filled" disabled={pending} onClick={() => run({ name })}>{pending ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />} Simpan</Button>
          )}
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run({ requiresDetail: !item.requiresDetail })}>{item.requiresDetail ? "Tanpa detail" : "Minta detail"}</Button>
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => run({ isActive: !item.isActive })}>{item.isActive ? "Nonaktifkan" : "Aktifkan"}</Button>
          <ConfirmButton action={removeTaxonomyAction.bind(null, kind, item.id)} title={`Hapus “${item.name}”?`} description="Jika sudah dipakai data kunjungan, pilihan hanya dinonaktifkan agar riwayat tetap utuh.">Hapus</ConfirmButton>
        </div>
      )}
      {msg && <p role="alert" className="w-full text-xs text-danger">{msg}</p>}
    </li>
  );
}
