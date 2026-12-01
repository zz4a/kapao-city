import { z } from "zod";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
] as const;

export const guestbookFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(160, "Nama lengkap maksimal 160 karakter."),
  origin: z
    .string()
    .trim()
    .min(2, "Asal kota, daerah, atau instansi wajib diisi.")
    .max(200, "Asal maksimal 200 karakter."),
  latitude: z.coerce
    .number({ invalid_type_error: "Koordinat latitude tidak valid." })
    .min(-90, "Latitude di luar rentang valid.")
    .max(90, "Latitude di luar rentang valid."),
  longitude: z.coerce
    .number({ invalid_type_error: "Koordinat longitude tidak valid." })
    .min(-180, "Longitude di luar rentang valid.")
    .max(180, "Longitude di luar rentang valid."),
  locationAccuracy: z.coerce
    .number()
    .nonnegative()
    .max(50000)
    .optional()
    .nullable(),
  locationCapturedAt: z
    .string()
    .datetime({ message: "Waktu pengambilan lokasi tidak valid." }),
  visitPurposeId: z.string().uuid("Pilih alasan kunjungan yang valid."),
  otherPurpose: z
    .string()
    .trim()
    .max(200, "Alasan kunjungan lainnya maksimal 200 karakter.")
    .optional()
    .nullable(),
  referralSourceId: z.string().uuid("Pilih sumber informasi yang valid."),
  otherReferral: z
    .string()
    .trim()
    .max(200, "Sumber informasi lainnya maksimal 200 karakter.")
    .optional()
    .nullable(),
  consentAccepted: z.literal("true", {
    errorMap: () => ({
      message: "Anda harus menyetujui kebijakan penggunaan data untuk dokumentasi internal.",
    }),
  }),
});

export function detectImageMimeFromBytes(buffer: Buffer): string | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  // WebP: RIFF .... WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}
