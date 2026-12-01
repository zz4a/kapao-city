"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Trash2, Loader2 } from "lucide-react";
import { deleteVisitorAction } from "@/actions/visitors";

export function VisitorRowActions({
  visitorId,
  visitorName,
}: {
  visitorId: string;
  visitorName: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Hapus catatan kunjungan atas nama "${visitorName}" beserta foto dokumentasinya? Tindakan ini tidak dapat dibatalkan.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      const res = await deleteVisitorAction(visitorId);
      if (!res.success) {
        alert(res.error.message);
        return;
      }
      router.refresh();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">
      <Link
        href={`/admin/visitors/${visitorId}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--outline)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]"
      >
        <Eye className="h-3.5 w-3.5" />
        <span>Detail</span>
      </Link>
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        aria-label={`Hapus data ${visitorName}`}
        className="inline-flex items-center justify-center rounded-full border border-[var(--outline)] p-1.5 text-[var(--text-secondary)] transition hover:border-[var(--danger)] hover:bg-[var(--danger-container)]/50 hover:text-[var(--danger)] disabled:opacity-50"
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
