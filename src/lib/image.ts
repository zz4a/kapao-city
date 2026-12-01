/** Utilitas gambar sisi browser: validasi + kompresi agar muat batas request Vercel dan hemat kuota tamu. */
export const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
export const MAX_ORIGINAL_MB = 25;

export function validateImage(file: File): string | null {
  if (!ACCEPTED.includes(file.type)) return "Format foto tidak didukung. Gunakan JPG, PNG, atau WebP.";
  if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) return `Ukuran foto terlalu besar (maksimal ${MAX_ORIGINAL_MB} MB sebelum dikompres).`;
  return null;
}

async function toBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      /* jatuh ke <img> */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error("decode"));
      img.src = url;
    });
  } finally {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<File> {
  const bmp = await toBitmap(file);
  const w = "naturalWidth" in bmp ? bmp.naturalWidth : bmp.width;
  const h = "naturalHeight" in bmp ? bmp.naturalHeight : bmp.height;
  const scale = Math.min(1, maxSide / Math.max(w, h));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  if ("close" in bmp) bmp.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("encode");
  const base = file.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
}
