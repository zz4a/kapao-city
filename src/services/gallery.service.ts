import "server-only";
import { asc, eq, max } from "drizzle-orm";
import { db, galleryImages } from "@/db";
import { deleteImage } from "@/lib/cloudinary";

const order = [asc(galleryImages.displayOrder), asc(galleryImages.createdAt)] as const;

export const listAllImages = async () => db.select().from(galleryImages).orderBy(...order);
export const listActiveImages = async () => db.select().from(galleryImages).where(eq(galleryImages.isActive, true)).orderBy(...order);

export async function addImage(v: { imageUrl: string; storagePublicId?: string | null; title?: string; caption?: string }) {
  const [{ m }] = await db.select({ m: max(galleryImages.displayOrder) }).from(galleryImages);
  const [row] = await db
    .insert(galleryImages)
    .values({ ...v, storagePublicId: v.storagePublicId ?? null, displayOrder: (m ?? -1) + 1 })
    .returning({ id: galleryImages.id });
  return row.id;
}

export const updateImage = (id: string, patch: Partial<{ title: string | null; caption: string | null; focalX: number; focalY: number; isActive: boolean; isHero: boolean }>) =>
  db.update(galleryImages).set(patch).where(eq(galleryImages.id, id));

export async function moveImage(id: string, dir: "up" | "down") {
  const all = await listAllImages();
  const i = all.findIndex((x) => x.id === id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= all.length) return;
  const ids = all.map((x) => x.id);
  [ids[i], ids[j]] = [ids[j], ids[i]];
  for (let k = 0; k < ids.length; k++) {
    if (all[k].id !== ids[k] || all[k].displayOrder !== k) {
      await db.update(galleryImages).set({ displayOrder: k }).where(eq(galleryImages.id, ids[k]));
    }
  }
}

export async function removeImage(id: string) {
  const [row] = await db.delete(galleryImages).where(eq(galleryImages.id, id)).returning({ p: galleryImages.storagePublicId });
  if (!row) return false;
  if (row.p) await deleteImage(row.p, "gallery");
  return true;
}
