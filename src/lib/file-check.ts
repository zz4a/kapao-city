import "server-only";

export type ImageKind = "jpeg" | "png" | "webp";

/** Periksa isi file (magic bytes), bukan hanya Content-Type dari client. */
export function sniffImage(buf: Buffer): ImageKind | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

type ReadResult = { ok: true; buffer: Buffer } | { ok: false; error: string };

export async function readImageFile(file: File, maxMb: number): Promise<ReadResult> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Foto wajib diunggah." };
  if (file.size > maxMb * 1024 * 1024) return { ok: false, error: `Ukuran foto melebihi batas ${maxMb} MB.` };
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!sniffImage(buffer)) return { ok: false, error: "Format foto tidak didukung. Gunakan JPG, PNG, atau WebP." };
  return { ok: true, buffer };
}
