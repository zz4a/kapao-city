import "server-only";
import { db } from "@/db";
import { galleryImages, type GalleryImage } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export async function listAllGalleryImages(): Promise<GalleryImage[]> {
  return db
    .select()
    .from(galleryImages)
    .orderBy(asc(galleryImages.displayOrder), asc(galleryImages.createdAt));
}

export async function getGalleryImageById(id: string): Promise<GalleryImage | null> {
  const rows = await db
    .select()
    .from(galleryImages)
    .where(eq(galleryImages.id, id))
    .limit(1);
  return rows[0] ?? null;
}
