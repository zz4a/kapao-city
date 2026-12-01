"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Loader2, CheckCircle2 } from "lucide-react";
import type { SiteContentConfig } from "@/services/public.service";
import type { VisitPurpose, ReferralSource } from "@/db/schema";
import {
  updateSystemSettingsAction,
  createVisitPurposeAction,
  toggleVisitPurposeAction,
  createReferralSourceAction,
  toggleReferralSourceAction,
} from "@/actions/settings";

export function SettingsManager({
  config,
  purposes,
  referrals,
}: {
  config: SiteContentConfig;
  purposes: VisitPurpose[];
  referrals: ReferralSource[];
}) {
  const router = useRouter();
  const [savingSys, setSavingSys] = useState(false);
  const [sysMsg, setSysMsg] = useState("");
  const [newPurpose, setNewPurpose] = useState("");
  const [newReferral, setNewReferral] = useState("");
  const [busyTax, setBusyTax] = useState(false);

  const handleSaveSystem = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSavingSys(true);
    setSysMsg("");
    try {
      const fd = new FormData(e.currentTarget);
      const res = await updateSystemSettingsAction(fd);
      if (!res.success) {
        alert(res.error.message);
        return;
      }
      setSysMsg("Konfigurasi sistem berhasil diperbarui.");
      router.refresh();
    } finally {
      setSavingSys(false);
    }
  };

  const handleAddPurpose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPurpose.trim()) return;
    setBusyTax(true);
    try {
      const res = await createVisitPurposeAction(newPurpose);
      if (!res.success) {
        alert(res.error.message);
        return;
      }
      setNewPurpose("");
      router.refresh();
    } finally {
      setBusyTax(false);
    }
  };

  const handleAddReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReferral.trim()) return;
    setBusyTax(true);
    try {
      const res = await createReferralSourceAction(newReferral);
      if (!res.success) {
        alert(res.error.message);
        return;
      }
      setNewReferral("");
      router.refresh();
    } finally {
      setBusyTax(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* System Configuration */}
      <form onSubmit={handleSaveSystem} className="m3-surface space-y-5 rounded-3xl p-6">
        <h2 className="font-display text-lg font-bold">
          Konfigurasi Tema, Upload & Retensi Data
        </h2>

        {sysMsg && (
          <p className="flex items-center gap-2 rounded-xl bg-[var(--primary-container)]/70 p-3 text-xs font-semibold text-[var(--on-primary-container)]">
            <CheckCircle2 className="h-4 w-4 text-[var(--primary)]" />
            <span>{sysMsg}</span>
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold">Tema Default</label>
            <select
              name="default_theme"
              defaultValue={config.default_theme}
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            >
              <option value="system">Ikuti Perangkat (System)</option>
              <option value="light">Mode Terang (Light)</option>
              <option value="dark">Mode Gelap (Dark)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Batas Foto Pengunjung (MB)
            </label>
            <input
              type="number"
              name="max_visitor_photo_mb"
              min={1}
              max={25}
              defaultValue={config.max_visitor_photo_mb}
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Batas Foto Galeri (MB)
            </label>
            <input
              type="number"
              name="max_gallery_image_mb"
              min={1}
              max={30}
              defaultValue={config.max_gallery_image_mb}
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold">
              Kebijakan Retensi (Hari)
            </label>
            <input
              type="number"
              name="retention_days"
              min={30}
              max={3650}
              defaultValue={config.retention_days}
              className="m3-input w-full px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingSys}
            className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold"
          >
            {savingSys ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Simpan Konfigurasi</span>
          </button>
        </div>
      </form>

      {/* Visit Purposes & Referral Sources */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="m3-surface space-y-4 rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold">Kategori Alasan Kunjungan</h2>
          <form onSubmit={handleAddPurpose} className="flex gap-2">
            <input
              type="text"
              value={newPurpose}
              onChange={(e) => setNewPurpose(e.target.value)}
              placeholder="Tambah kategori alasan baru..."
              className="m3-input flex-1 px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={busyTax}
              className="m3-primary-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          </form>

          <ul className="divide-y divide-[var(--outline-subtle)]">
            {purposes.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                <span className={p.isActive ? "font-medium" : "line-through opacity-55"}>
                  {p.name}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleVisitPurposeAction(p.id, !p.isActive);
                    router.refresh();
                  }}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    p.isActive
                      ? "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                  }`}
                >
                  {p.isActive ? "Aktif" : "Nonaktif"}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="m3-surface space-y-4 rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold">Pilihan Sumber Informasi</h2>
          <form onSubmit={handleAddReferral} className="flex gap-2">
            <input
              type="text"
              value={newReferral}
              onChange={(e) => setNewReferral(e.target.value)}
              placeholder="Tambah sumber informasi baru..."
              className="m3-input flex-1 px-3.5 py-2 text-xs"
            />
            <button
              type="submit"
              disabled={busyTax}
              className="m3-primary-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Tambah</span>
            </button>
          </form>

          <ul className="divide-y divide-[var(--outline-subtle)]">
            {referrals.map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2.5 text-xs">
                <span className={r.isActive ? "font-medium" : "line-through opacity-55"}>
                  {r.name}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleReferralSourceAction(r.id, !r.isActive);
                    router.refresh();
                  }}
                  className={`rounded-full px-3 py-1 font-semibold ${
                    r.isActive
                      ? "bg-[var(--primary-container)] text-[var(--on-primary-container)]"
                      : "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                  }`}
                >
                  {r.isActive ? "Aktif" : "Nonaktif"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
