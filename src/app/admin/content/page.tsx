import React from "react";
import { getSiteSettingsMap } from "@/services/public.service";
import { ContentEditorForm } from "@/components/admin/content-editor-form";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manajemen Konten Landing Page",
};

export default async function AdminContentPage() {
  const content = await getSiteSettingsMap();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
          CMS Landing Page
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
          Pengaturan Konten & Identitas Halaman
        </h1>
      </div>

      <ContentEditorForm initial={content} />
    </div>
  );
}
