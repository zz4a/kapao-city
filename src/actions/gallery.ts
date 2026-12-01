"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { galleryImages } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminForAction } from "@/lib/auth/guard";
import { galleryItemSchema } from "@/lib/validations/admin";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageMimeFromBytes,
} from "@/lib/validations/guestbook";
import { uploadPublicGalleryImage, deleteCloudinaryAsset } from "@/lib/cloudinary";
import { getGalleryImageById } from "@/services/gallery.service";
import { getSiteSettingsMap } from "@/services/public.service";
import { recordAuditLog } from "@/services/audit.service";
import type { ActionResult } from "@/lib/utils";

export async function createGalleryImageAction(
  formData: FormData
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();

  const parsed = galleryItemSchema.safeParse({
    title: formData.get("title"),
    caption: formData.get("caption") || null,
    imageUrl: formData.get("imageUrl") || null,
    displayOrder: formData.get("displayOrder") || 0,
    isHero: formData.get("isHero") === "true",
    isActive: formData.get("isActive") !== "false",
  });

  if (!parsed.success) {
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Data gambar galeri tidak valid.",
      },
    };
  }

  const fileEntry = formData.get("file");
  let finalImageUrl = parsed.data.imageUrl?.trim() || "";
  let storagePublicId: string | null = null;

  if (fileEntry instanceof File && fileEntry.size > 0) {
    const settings = await getSiteSettingsMap();
    const maxBytes = settings.max_gallery_image_mb * 1024 * 1024;
    if (fileEntry.size > maxBytes) {
      return {
        success: false,
        error: {
          code: "FILE_TOO_LARGE",
          message: `Ukuran gambar galeri maksimal ${settings.max_gallery_image_mb} MB.`,
        },
      };
    }

    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const mime = detectImageMimeFromBytes(buffer);
    if (!mime || !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)) {
      return {
        success: false,
        error: {
          code: "INVALID_MIME",
          message: "Format gambar harus JPG, JPEG, PNG, atau WebP.",
        },
      };
    }

    const uploaded = await uploadPublicGalleryImage(buffer);
    finalImageUrl = uploaded.secureUrl;
    storagePublicId = uploaded.publicId;
  }

  if (!finalImageUrl) {
    return {
      success: false,
      error: {
        code: "IMAGE_REQUIRED",
        message: "Unggah file gambar atau masukkan URL/path gambar yang valid.",
      },
    };
  }

  try {
    const [created] = await db
      .insert(galleryImages)
      .values({
        imageUrl: finalImageUrl,
        storagePublicId,
        title: parsed.data.title,
        caption: parsed.data.caption || null,
        displayOrder: parsed.data.displayOrder,
        isHero: parsed.data.isHero,
        isActive: parsed.data.isActive,
      })
      .returning({ id: galleryImages.id });

    await recordAuditLog({
      adminId: session.sub,
      action: "CREATE_GALLERY_IMAGE",
      entityType: "gallery_image",
      entityId: created.id,
      metadata: { title: parsed.data.title, isHero: parsed.data.isHero },
    });

    revalidatePath("/");
    revalidatePath("/admin/gallery");

    return { success: true, data: undefined };
  } catch (err) {
    if (storagePublicId) {
      await deleteCloudinaryAsset(storagePublicId, "upload");
    }
    console.error("Gagal menambah gambar galeri:", err);
    return {
      success: false,
      error: {
        code: "DB_ERROR",
        message: "Gagal menyimpan gambar galeri ke database.",
      },
    };
  }
}

export async function updateGalleryImageAction(
  id: string,
  updates: {
    title?: string;
    caption?: string | null;
    imageUrl?: string;
    displayOrder?: number;
    isHero?: boolean;
    isActive?: boolean;
  }
): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  const existing = await getGalleryImageById(id);
  if (!existing) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Gambar galeri tidak ditemukan." },
    };
  }

  await db
    .update(galleryImages)
    .set({
      ...(updates.title !== undefined ? { title: updates.title.trim() } : {}),
      ...(updates.caption !== undefined ? { caption: updates.caption } : {}),
      ...(updates.imageUrl !== undefined && updates.imageUrl.trim()
        ? { imageUrl: updates.imageUrl.trim() }
        : {}),
      ...(updates.displayOrder !== undefined ? { displayOrder: updates.displayOrder } : {}),
      ...(updates.isHero !== undefined ? { isHero: updates.isHero } : {}),
      ...(updates.isActive !== undefined ? { isActive: updates.isActive } : {}),
      updatedAt: new Date(),
    })
    .where(eq(galleryImages.id, id));

  await recordAuditLog({
    adminId: session.sub,
    action: "UPDATE_GALLERY_IMAGE",
    entityType: "gallery_image",
    entityId: id,
    metadata: updates as Record<string, unknown>,
  });

  revalidatePath("/");
  revalidatePath("/admin/gallery");

  return { success: true, data: undefined };
}

export async function deleteGalleryImageAction(id: string): Promise<ActionResult<void>> {
  const session = await requireAdminForAction();
  const existing = await getGalleryImageById(id);
  if (!existing) {
    return {
      success: false,
      error: { code: "NOT_FOUND", message: "Gambar galeri tidak ditemukan." },
    };
  }

  await db.delete(galleryImages).where(eq(galleryImages.id, id));

  if (existing.storagePublicId) {
    await deleteCloudinaryAsset(existing.storagePublicId, "upload");
  }

  await recordAuditLog({
    adminId: session.sub,
    action: "DELETE_GALLERY_IMAGE",
    entityType: "gallery_image",
    entityId: id,
    metadata: { title: existing.title },
  });

  revalidatePath("/");
  revalidatePath("/admin/gallery");

  return { success: true, data: undefined };
}
