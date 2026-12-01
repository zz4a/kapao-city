import type { Metadata } from "next";
import { ArrowDown, ArrowUp, Eye, EyeOff, Star } from "lucide-react";
import { deleteGalleryImageAction, moveGalleryImageAction, setGalleryFlagAction, updateGalleryMetaAction } from "@/actions/gallery";
import { GalleryUploadForm } from "@/components/admin/gallery-upload-form";
import { Empty, PageHeader, Panel } from "@/components/admin/ui";
import { ActionForm, Field, Input } from "@/components/ui/action-form";
import { ActionButton, ConfirmButton } from "@/components/ui/confirm-button";
import { cloudUrl } from "@/lib/cloud-url";
import { requirePageAdmin } from "@/lib/auth/guard";
import { listAllImages } from "@/services/gallery.service";

export const metadata: Metadata = { title: "Galeri" };

export default async function GalleryAdmin() {
  const admin = await requirePageAdmin("viewer");
  const canEdit = admin.role !== "viewer";
  const images = await listAllImages();

  return (
    <>
      <PageHeader title="Galeri landing page" description="Gambar bertanda hero tampil bergantian di bagian atas. Jika tidak ada yang ditandai, gambar pertama dipakai. Urutan di sini adalah urutan di galeri publik." />
      {canEdit && <Panel title="Tambah gambar" className="mb-10"><GalleryUploadForm /></Panel>}

      {images.length === 0 ? <Empty>Belum ada gambar. Tambahkan foto Kapao City agar landing page tampil dengan fotografi.</Empty> : (
        <ul className="space-y-6">
          {images.map((img, i) => (
            <li key={img.id} className="grid gap-5 rounded-[28px] border border-outline bg-surface p-4 sm:p-5 md:grid-cols-[14rem_1fr]">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cloudUrl(img.imageUrl, 480)} alt={img.title ?? "Gambar galeri"} className={`aspect-[4/3] w-full rounded-2xl bg-elevated object-cover ${img.isActive ? "" : "opacity-40"}`} style={{ objectPosition: `${img.focalX}% ${img.focalY}%` }} />
                <div className="absolute left-2 top-2 flex gap-1 text-xs font-semibold">
                  {img.isHero && <span className="rounded-full bg-primary px-2.5 py-1 text-on-primary">Hero</span>}
                  {!img.isActive && <span className="rounded-full bg-elevated px-2.5 py-1">Disembunyikan</span>}
                </div>
              </div>
              <div className="min-w-0">
                {canEdit ? (
                  <ActionForm action={updateGalleryMetaAction} submitLabel="Simpan" submitSize="sm" className="space-y-3">
                    <input type="hidden" name="id" value={img.id} />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field name="title" label="Judul"><Input name="title" defaultValue={img.title ?? ""} maxLength={120} /></Field>
                      <Field name="caption" label="Caption"><Input name="caption" defaultValue={img.caption ?? ""} maxLength={400} /></Field>
                      <Field name="focalX" label={`Fokus horizontal (${img.focalX}%)`}><Input name="focalX" type="range" min={0} max={100} defaultValue={img.focalX} className="!min-h-0 !border-0 !p-0" /></Field>
                      <Field name="focalY" label={`Fokus vertikal (${img.focalY}%)`}><Input name="focalY" type="range" min={0} max={100} defaultValue={img.focalY} className="!min-h-0 !border-0 !p-0" /></Field>
                    </div>
                  </ActionForm>
                ) : <p className="text-sm"><strong>{img.title}</strong> {img.caption}</p>}
                <p className="mt-3 truncate text-xs text-muted">{img.storagePublicId ? "Diunggah ke Cloudinary" : "Sumber online / lokal"} · {img.imageUrl}</p>
                {canEdit && (
                  <div className="mt-4 flex flex-wrap items-center gap-1">
                    <ActionButton label="Naikkan urutan" disabled={i === 0} action={moveGalleryImageAction.bind(null, img.id, "up")}><ArrowUp size={17} /></ActionButton>
                    <ActionButton label="Turunkan urutan" disabled={i === images.length - 1} action={moveGalleryImageAction.bind(null, img.id, "down")}><ArrowDown size={17} /></ActionButton>
                    <ActionButton label={img.isHero ? "Lepas dari hero" : "Jadikan hero"} variant={img.isHero ? "tonal" : "ghost"} action={setGalleryFlagAction.bind(null, img.id, "isHero", !img.isHero)}><Star size={17} /></ActionButton>
                    <ActionButton label={img.isActive ? "Sembunyikan" : "Tampilkan"} action={setGalleryFlagAction.bind(null, img.id, "isActive", !img.isActive)}>{img.isActive ? <Eye size={17} /> : <EyeOff size={17} />}</ActionButton>
                    <span className="ml-auto"><ConfirmButton action={deleteGalleryImageAction.bind(null, img.id)} title="Hapus gambar?" description="Gambar dihapus dari galeri dan dari penyimpanan jika diunggah ke Cloudinary.">Hapus</ConfirmButton></span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
