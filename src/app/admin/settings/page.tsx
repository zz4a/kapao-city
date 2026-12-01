import React from "react";
import { getSiteSettingsMap } from "@/services/public.service";
import { listAllTaxonomies } from "@/services/settings.service";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pengaturan Sistem",
};

export default async function AdminSettingsPage() {
  const [config, taxonomies] = await Promise.all([
    getSiteSettingsMap(),
    listAllTaxonomies(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
          Konfigurasi & Taksonomi
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
          Pengaturan Sistem & Kategori Formulir
        </h1>
      </div>

      <SettingsManager
        config={config}
        purposes={taxonomies.purposes}
        referrals={taxonomies.referrals}
      />
    </div>
  );
}
