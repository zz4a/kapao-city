import type { Metadata } from "next";
import { saveContentAction } from "@/actions/content";
import { PageHeader, Panel } from "@/components/admin/ui";
import { ActionForm, Field, Input, Textarea } from "@/components/ui/action-form";
import { requirePageAdmin } from "@/lib/auth/guard";
import { getSettings } from "@/services/settings.service";

export const metadata: Metadata = { title: "Konten" };

export default async function ContentPage() {
  const admin = await requirePageAdmin("viewer");
  const { content: c } = await getSettings();
  const ro = admin.role === "viewer";
  return (
    <>
      <PageHeader title="Konten landing page" description={ro ? "Anda hanya dapat melihat konten." : "Perubahan langsung tampil di halaman publik."} />
      <ActionForm action={saveContentAction} submitLabel="Simpan konten" hideSubmit={ro} className="space-y-8">
        <fieldset disabled={ro} className="space-y-8">
          <Panel title="Identitas & hero">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="siteName" label="Nama website"><Input name="siteName" defaultValue={c.siteName} maxLength={60} /></Field>
              <Field name="ctaText" label="Teks tombol utama"><Input name="ctaText" defaultValue={c.ctaText} maxLength={40} /></Field>
              <Field name="heroHeading" label="Judul hero" className="sm:col-span-2"><Input name="heroHeading" defaultValue={c.heroHeading} maxLength={100} /></Field>
              <Field name="heroSubheading" label="Subjudul hero" className="sm:col-span-2"><Textarea name="heroSubheading" defaultValue={c.heroSubheading} maxLength={240} rows={2} /></Field>
              <Field name="description" label="Deskripsi (SEO)" className="sm:col-span-2"><Textarea name="description" defaultValue={c.description} maxLength={300} rows={2} /></Field>
            </div>
          </Panel>
          <Panel title="Tentang Kapao City">
            <div className="space-y-4">
              <Field name="aboutTitle" label="Judul"><Input name="aboutTitle" defaultValue={c.aboutTitle} maxLength={100} /></Field>
              <Field name="aboutBody" label="Isi" hint="Pisahkan paragraf dengan baris kosong."><Textarea name="aboutBody" defaultValue={c.aboutBody} maxLength={2000} rows={8} /></Field>
            </div>
          </Panel>
          <Panel title="Footer & kontak" description="Kolom kosong tidak ditampilkan.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="footerText" label="Teks footer" className="sm:col-span-2"><Textarea name="footerText" defaultValue={c.footerText} maxLength={300} rows={2} /></Field>
              <Field name="contactEmail" label="Email kontak"><Input name="contactEmail" type="email" defaultValue={c.contactEmail} /></Field>
              <Field name="website" label="Website"><Input name="website" type="url" defaultValue={c.website} placeholder="https://" /></Field>
              <Field name="instagram" label="Instagram"><Input name="instagram" type="url" defaultValue={c.instagram} placeholder="https://instagram.com/…" /></Field>
              <Field name="tiktok" label="TikTok"><Input name="tiktok" type="url" defaultValue={c.tiktok} placeholder="https://tiktok.com/@…" /></Field>
              <Field name="facebook" label="Facebook"><Input name="facebook" type="url" defaultValue={c.facebook} placeholder="https://facebook.com/…" /></Field>
            </div>
          </Panel>
        </fieldset>
      </ActionForm>
    </>
  );
}
