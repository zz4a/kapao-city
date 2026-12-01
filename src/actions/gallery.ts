"use server";

import { fail, ok, type ActionResult, type FormState } from "@/lib/result";
import { fieldErrors, galleryMetaSchema, galleryUrlSchema } from "@/lib/validations";
import { requireAdmin } from "@/lib/auth/guard";
import { safe } from "@/lib/auth/safe";
import { readImageFile } from "@/lib/file-check";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import { audit } from "@/services/audit.service";
import { addImage, moveImage, removeImage, updateImage } from "@/services/gallery.service";
import { getSettings } from "@/services/settings.service";
import { refreshAll, str } from "./_helpers";

/** Satu form: unggah file ATAU tempel URL/path lokal. */
export async function addGalleryImageAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const title = str(fd, "title");
    const caption = str(fd, "caption");
    const file = fd.get("file");

    if (file instanceof File && file.size > 0) {
      const { preferences } = await getSettings();
      const img = await readImageFile(file, preferences.maxGalleryImageMb);
      if (!img.ok) return fail("PHOTO_INVALID", img.error);
      const up = await uploadImage(img.buffer, "gallery");
      try {
        const id = await addImage({ imageUrl: up.url, storagePublicId: up.publicId, title: title?.trim() || undefined, caption: caption?.trim() || undefined });
        await audit(admin.id, "gallery.add", "gallery_image", id, { source: "upload" });
      } catch (e) {
        await deleteImage(up.publicId, "gallery");
        throw e;
      }
    } else {
      const parsed = galleryUrlSchema.safeParse({ title, caption, url: str(fd, "url") });
      if (!parsed.success) return fail("VALIDATION", "Pilih file atau isi URL gambar yang valid.", fieldErrors(parsed.error));
      const id = await addImage({ imageUrl: parsed.data.url, title: parsed.data.title, caption: parsed.data.caption });
      await audit(admin.id, "gallery.add", "gallery_image", id, { source: "url" });
    }
    refreshAll();
    return ok(undefined, "Gambar ditambahkan.");
  });
}

export async function updateGalleryMetaAction(_p: FormState, fd: FormData): Promise<FormState> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    const parsed = galleryMetaSchema.safeParse(Object.fromEntries(fd));
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian.", fieldErrors(parsed.error));
    await updateImage(parsed.data.id, { title: parsed.data.title ?? null, caption: parsed.data.caption ?? null, focalX: parsed.data.focalX, focalY: parsed.data.focalY });
    await audit(admin.id, "gallery.update", "gallery_image", parsed.data.id);
    refreshAll();
    return ok(undefined, "Caption disimpan.");
  });
}

export async function setGalleryFlagAction(id: string, flag: "isActive" | "isHero", value: boolean): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    await updateImage(id, { [flag]: value });
    await audit(admin.id, `gallery.${flag}`, "gallery_image", id, { value });
    refreshAll();
    return ok();
  });
}

export async function moveGalleryImageAction(id: string, dir: "up" | "down"): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    await moveImage(id, dir);
    await audit(admin.id, "gallery.reorder", "gallery_image", id, { dir });
    refreshAll();
    return ok();
  });
}

export async function deleteGalleryImageAction(id: string): Promise<ActionResult> {
  return safe(async () => {
    const admin = await requireAdmin("admin");
    if (!(await removeImage(id))) return fail("NOT_FOUND", "Gambar tidak ditemukan.");
    await audit(admin.id, "gallery.delete", "gallery_image", id);
    refreshAll();
    return ok(undefined, "Gambar dihapus.");
  });
}
