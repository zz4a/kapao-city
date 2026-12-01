import type { Metadata } from "next";
import { purgeExpiredAction, savePreferencesAction } from "@/actions/settings";
import { TaxonomyManager } from "@/components/admin/taxonomy-manager";
import { PageHeader, Panel } from "@/components/admin/ui";
import { ActionForm, Field, Input, Select } from "@/components/ui/action-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { requirePageAdmin } from "@/lib/auth/guard";
import { getSettings } from "@/services/settings.service";
import { listTaxonomy } from "@/services/taxonomy.service";

export const metadata: Metadata = { title: "Pengaturan" };

export default async function SettingsPage() {
  const admin = await requirePageAdmin("viewer");
  const canEdit = admin.role !== "viewer";
  const [{ preferences: p }, purposes, referrals] = await Promise.all([getSettings(), listTaxonomy("purpose"), listTaxonomy("referral")]);

  return (
    <>
      <PageHeader title="Pengaturan" description="Tampilan, batas unggahan, pilihan formulir, dan kebijakan retensi data." />
      <div className="space-y-8">
        <Panel title="Umum">
          <ActionForm action={savePreferencesAction} submitLabel="Simpan pengaturan" hideSubmit={!canEdit} className="space-y-4">
            <fieldset disabled={!canEdit} className="grid gap-4 sm:grid-cols-2">
              <Field name="defaultTheme" label="Tema default" hint="Dipakai saat tamu belum memilih tema sendiri."><Select name="defaultTheme" defaultValue={p.defaultTheme}><option value="system">Ikuti perangkat</option><option value="light">Terang</option><option value="dark">Gelap</option></Select></Field>
              <Field name="galleryLayout" label="Tata letak galeri"><Select name="galleryLayout" defaultValue={p.galleryLayout}><option value="editorial">Editorial (campuran ukuran)</option><option value="grid">Grid seragam</option></Select></Field>
              <Field name="maxVisitorPhotoMb" label="Batas foto pengunjung (MB)" hint="Setelah kompresi di browser. Maksimal 4 MB (batas request Vercel)."><Input name="maxVisitorPhotoMb" type="number" step="0.5" min={0.5} max={4} defaultValue={p.maxVisitorPhotoMb} /></Field>
              <Field name="maxGalleryImageMb" label="Batas gambar galeri (MB)"><Input name="maxGalleryImageMb" type="number" step="0.5" min={0.5} max={4} defaultValue={p.maxGalleryImageMb} /></Field>
              <Field name="retentionDays" label="Masa simpan data kunjungan (hari)" hint="Dipakai oleh tombol hapus data kedaluwarsa di bawah." className="sm:col-span-2"><Input name="retentionDays" type="number" min={30} max={3650} defaultValue={p.retentionDays} /></Field>
            </fieldset>
          </ActionForm>
        </Panel>

        <Panel title="Alasan kunjungan" description="Pilihan yang tampil di formulir buku tamu."><TaxonomyManager kind="purpose" items={purposes} canEdit={canEdit} noun="alasan" /></Panel>
        <Panel title="Sumber informasi" description="Pilihan “Tahu Kapao City dari mana?”."><TaxonomyManager kind="referral" items={referrals} canEdit={canEdit} noun="sumber" /></Panel>

        {admin.role === "superadmin" && (
          <Panel title="Retensi data" description={`Hapus permanen kunjungan (beserta foto) yang lebih lama dari ${p.retentionDays} hari. Jalankan secara berkala sesuai kebijakan privasi.`}>
            <ConfirmButton action={purgeExpiredAction} confirmLabel="Hapus data kedaluwarsa" title="Hapus data kedaluwarsa?" description={`Semua kunjungan lebih dari ${p.retentionDays} hari akan dihapus permanen beserta fotonya.`}>Hapus data kedaluwarsa</ConfirmButton>
          </Panel>
        )}
      </div>
    </>
  );
}
