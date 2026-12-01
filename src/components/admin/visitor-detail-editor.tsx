"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Trash2, Loader2, CheckCircle2 } from "lucide-react";
import type { VisitorWithRelations } from "@/services/visitor.service";
import type { VisitPurpose, ReferralSource } from "@/db/schema";
import { updateVisitorAction, deleteVisitorAction } from "@/actions/visitors";

export function VisitorDetailEditor({
  visitor,
  purposes,
  referrals,
}: {
  visitor: VisitorWithRelations;
  purposes: VisitPurpose[];
  referrals: ReferralSource[];
}) {
  const router = useRouter();
  const [name, setName] = useState(visitor.name);
  const [origin, setOrigin] = useState(visitor.origin);
  const [visitPurposeId, setVisitPurposeId] = useState(visitor.visitPurposeId);
  const [otherPurpose, setOtherPurpose] = useState(visitor.otherPurpose || "");
  const [referralSourceId, setReferralSourceId] = useState(visitor.referralSourceId);
  const [otherReferral, setOtherReferral] = useState(visitor.otherReferral || "");
  const [visitedAt, setVisitedAt] = useState(
    new Date(visitor.visitedAt).toISOString().slice(0, 16)
  );

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const fd = new FormData();
      fd.append("id", visitor.id);
      fd.append("name", name);
      fd.append("origin", origin);
      fd.append("visitPurposeId", visitPurposeId);
      fd.append("otherPurpose", otherPurpose);
      fd.append("referralSourceId", referralSourceId);
      fd.append("otherReferral", otherReferral);
      fd.append("visitedAt", new Date(visitedAt).toISOString());

      const res = await updateVisitorAction(fd);
      if (!res.success) {
        setError(res.error.message);
        return;
      }

      setMessage("Perubahan data pengunjung berhasil disimpan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const ok = window.confirm(
      `Hapus permanen data kunjungan "${visitor.name}" dan foto dokumentasinya?`
    );
    if (!ok) return;

    setDeleting(true);
    try {
      const res = await deleteVisitorAction(visitor.id);
      if (!res.success) {
        setError(res.error.message);
        return;
      }
      router.push("/admin/visitors");
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="m3-surface space-y-5 rounded-3xl p-6">
      <div className="flex items-center justify-between border-b border-[var(--outline-subtle)] pb-4">
        <h2 className="font-display text-lg font-bold">Edit Data Pengunjung</h2>
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--danger)]/40 px-3.5 py-1.5 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-container)]/50"
        >
          {deleting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
          <span>Hapus Kunjungan</span>
        </button>
      </div>

      {error && (
        <p className="rounded-xl bg-[var(--danger-container)]/60 p-3 text-xs text-[var(--text-primary)]">
          {error}
        </p>
      )}
      {message && (
        <p className="flex items-center gap-2 rounded-xl bg-[var(--primary-container)]/60 p-3 text-xs font-medium text-[var(--on-primary-container)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--primary)]" />
          <span>{message}</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Nama Lengkap</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Asal</label>
          <input
            type="text"
            required
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Alasan Kunjungan</label>
          <select
            value={visitPurposeId}
            onChange={(e) => setVisitPurposeId(e.target.value)}
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          >
            {purposes.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Keterangan Alasan Lainnya
          </label>
          <input
            type="text"
            value={otherPurpose}
            onChange={(e) => setOtherPurpose(e.target.value)}
            placeholder="Opsional"
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Sumber Informasi</label>
          <select
            value={referralSourceId}
            onChange={(e) => setReferralSourceId(e.target.value)}
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          >
            {referrals.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">
            Keterangan Sumber Lainnya
          </label>
          <input
            type="text"
            value={otherReferral}
            onChange={(e) => setOtherReferral(e.target.value)}
            placeholder="Opsional"
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">Waktu Kunjungan</label>
          <input
            type="datetime-local"
            required
            value={visitedAt}
            onChange={(e) => setVisitedAt(e.target.value)}
            className="m3-input w-full px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Simpan Perubahan</span>
        </button>
      </div>
    </form>
  );
}
