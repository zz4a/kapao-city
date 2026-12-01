"use client";

import { addGalleryImageAction } from "@/actions/gallery";
import { ActionForm, Field, Input, Textarea } from "@/components/ui/action-form";
import { compressImage, validateImage } from "@/lib/image";

export function GalleryUploadForm() {
  return (
    <ActionForm
      action={addGalleryImageAction}
      submitLabel="Tambahkan gambar"
      pendingLabel="Mengunggah…"
      resetOnSuccess
      className="space-y-4"
      transform={async (fd) => {
        const f = fd.get("file");
        if (f instanceof File && f.size > 0 && !validateImage(f)) {
          try { fd.set("file", await compressImage(f, 2400, 0.85)); } catch { /* kirim apa adanya; server akan memvalidasi */ }
        }
        return fd;
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="file" label="Unggah file" hint="JPG, PNG, atau WebP. Otomatis dikompres di browser.">
          <input id="file" name="file" type="file" accept="image/jpeg,image/png,image/webp" className="field file:mr-3 file:rounded-full file:border-0 file:bg-container file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-on-container" />
        </Field>
        <Field name="url" label="atau URL / path lokal" hint="https://… atau /images/foto.jpg (dari folder public)">
          <Input name="url" placeholder="https://" />
        </Field>
        <Field name="title" label="Judul"><Input name="title" maxLength={120} /></Field>
        <Field name="caption" label="Caption"><Textarea name="caption" maxLength={400} className="min-h-12" rows={2} /></Field>
      </div>
    </ActionForm>
  );
}
