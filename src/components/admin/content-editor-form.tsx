"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Loader2, CheckCircle2 } from "lucide-react";
import type { SiteContentConfig } from "@/services/public.service";
import { updateSiteContentAction } from "@/actions/content";

export function ContentEditorForm({ initial }: { initial: SiteContentConfig }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    try {
      const fd = new FormData(e.currentTarget);
      const res = await updateSiteContentAction(fd);
      if (!res.success) {
        setErrorMsg(res.error.message);
        return;
      }
      setSuccessMsg("Konten landing page berhasil diperbarui dan dipublikasikan.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="m3-surface space-y-6 rounded-3xl p-6 sm:p-8">
      {errorMsg && (
        <p className="rounded-xl bg-[var(--danger-container)]/60 p-3.5 text-xs">
          {errorMsg}
        </p>
      )}
      {successMsg && (
        <p className="flex items-center gap-2 rounded-xl bg-[var(--primary-container)]/70 p-3.5 text-xs font-semibold text-[var(--on-primary-container)]">
          <CheckCircle2 className="h-4 w-4 text-[var(--primary)]" />
          <span>{successMsg}</span>
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold">Nama Website</label>
          <input
            name="website_name"
            defaultValue={initial.website_name}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Tagline</label>
          <input
            name="website_tagline"
            defaultValue={initial.website_tagline}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">
            Deskripsi Singkat Website (SEO & Footer)
          </label>
          <textarea
            name="description"
            rows={2}
            defaultValue={initial.description}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">Hero Heading Utama</label>
          <input
            name="hero_heading"
            defaultValue={initial.hero_heading}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">Hero Subheading</label>
          <textarea
            name="hero_subheading"
            rows={2}
            defaultValue={initial.hero_subheading}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Teks Tombol CTA Utama</label>
          <input
            name="cta_text"
            defaultValue={initial.cta_text}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Judul Section About</label>
          <input
            name="about_title"
            defaultValue={initial.about_title}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">Narasi About Kapao City</label>
          <textarea
            name="about_body"
            rows={4}
            defaultValue={initial.about_body}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Alamat Footer</label>
          <input
            name="footer_address"
            defaultValue={initial.footer_address}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">Kontak Email / Telepon</label>
          <input
            name="footer_contact"
            defaultValue={initial.footer_contact}
            required
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">URL Instagram</label>
          <input
            name="footer_instagram"
            defaultValue={initial.footer_instagram}
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold">URL TikTok</label>
          <input
            name="footer_tiktok"
            defaultValue={initial.footer_tiktok}
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold">URL Website Resmi</label>
          <input
            name="footer_website"
            defaultValue={initial.footer_website}
            className="m3-input w-full px-4 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={saving}
          className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-semibold"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Simpan Konten Landing Page</span>
        </button>
      </div>
    </form>
  );
}
