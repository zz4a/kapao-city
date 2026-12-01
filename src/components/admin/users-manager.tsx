"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, Loader2, ShieldCheck } from "lucide-react";
import { createAdminUserAction } from "@/actions/settings";
import { formatDateTimeID } from "@/lib/utils";

interface AdminRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
}

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: unknown;
  createdAt: Date;
  adminName: string | null;
  adminEmail: string | null;
}

export function UsersAndAuditManager({
  isSuperAdmin,
  admins,
  logs,
}: {
  isSuperAdmin: boolean;
  admins: AdminRow[];
  logs: AuditRow[];
}) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const handleCreateAdmin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      const formEl = e.currentTarget;
      const fd = new FormData(formEl);
      const res = await createAdminUserAction(fd);
      if (!res.success) {
        setError(res.error.message);
        return;
      }
      formEl.reset();
      router.refresh();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="m3-surface space-y-4 rounded-3xl p-6 lg:col-span-7">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold">
            <ShieldCheck className="h-5 w-5 text-[var(--primary)]" />
            <span>Daftar Administrator Terdaftar</span>
          </h2>
          <div className="divide-y divide-[var(--outline-subtle)]">
            {admins.map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-semibold">{a.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{a.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[var(--primary-container)] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[var(--on-primary-container)]">
                    {a.role}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)]">
                    {formatDateTimeID(a.createdAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="m3-surface rounded-3xl p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold">Tambah Administrator</h2>
          {!isSuperAdmin ? (
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              Penambahan akun administrator baru hanya dapat dilakukan oleh akun dengan peran{" "}
              <strong>Super Admin</strong>.
            </p>
          ) : (
            <form onSubmit={handleCreateAdmin} className="mt-4 space-y-4">
              {error && (
                <p className="rounded-xl bg-[var(--danger-container)]/60 p-3 text-xs">
                  {error}
                </p>
              )}
              <div>
                <label className="mb-1 block text-xs font-semibold">Nama Lengkap</label>
                <input
                  name="name"
                  required
                  placeholder="Nama Pengelola"
                  className="m3-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Email</label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="staff@kapaocity.id"
                  className="m3-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Kata Sandi Awal (Min. 10 Karakter)
                </label>
                <input
                  name="password"
                  type="password"
                  required
                  minLength={10}
                  className="m3-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Peran RBAC</label>
                <select name="role" className="m3-input w-full px-3.5 py-2.5 text-sm">
                  <option value="admin">Administrator</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="m3-primary-btn inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus className="h-4 w-4" />
                )}
                <span>Daftarkan Administrator</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Audit Logs */}
      <div className="m3-surface overflow-hidden rounded-3xl">
        <div className="border-b border-[var(--outline-subtle)] p-6">
          <h2 className="font-display text-lg font-bold">
            Audit Log Aktivitas Administrator
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Rekam jejak otomatis untuk perubahan data, penghapusan, ekspor, dan konfigurasi sistem.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--surface-elevated)] font-semibold text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-3">Waktu</th>
                <th className="px-5 py-3">Administrator</th>
                <th className="px-5 py-3">Aksi</th>
                <th className="px-5 py-3">Entitas</th>
                <th className="px-5 py-3">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--outline-subtle)]">
              {logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-[var(--text-secondary)]"
                  >
                    Belum ada catatan audit log.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="whitespace-nowrap px-5 py-3 text-[var(--text-secondary)]">
                      {formatDateTimeID(log.createdAt)}
                    </td>
                    <td className="px-5 py-3 font-medium">
                      {log.adminName || "Sistem"}
                    </td>
                    <td className="px-5 py-3">
                      <span className="rounded-full bg-[var(--primary-container)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--on-primary-container)]">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)]">
                      {log.entityType} {log.entityId ? `(${log.entityId.slice(0, 8)})` : ""}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      {JSON.stringify(log.metadata || {})}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
