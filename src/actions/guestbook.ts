"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { visitors, visitPurposes, referralSources } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageMimeFromBytes,
  guestbookFieldsSchema,
} from "@/lib/validations/guestbook";
import { uploadPrivateVisitorPhoto, deleteCloudinaryAsset } from "@/lib/cloudinary";
import { checkRateLimit, getClientIpFromHeaders } from "@/lib/rate-limit";
import { getSiteSettingsMap } from "@/services/public.service";
import type { ActionResult } from "@/lib/utils";

export interface GuestbookReceipt {
  visitorId: string;
  name: string;
  origin: string;
  visitedAt: string;
}

export async function createGuestbookEntry(
  formData: FormData
): Promise<ActionResult<GuestbookReceipt>> {
  const headersList = await headers();
  const clientIp = getClientIpFromHeaders(headersList);

  // Rate limiting: maksimal 8 pengiriman per 15 menit per IP
  const rl = checkRateLimit(`guestbook:${clientIp}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return {
      success: false,
      error: {
        code: "RATE_LIMITED",
        message: `Terlalu banyak percobaan pengiriman. Silakan tunggu ${rl.retryAfterSec} detik sebelum mencoba lagi.`,
      },
    };
  }

  // Validasi field teks & koordinat via Zod
  const rawFields = {
    name: formData.get("name"),
    origin: formData.get("origin"),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    locationAccuracy: formData.get("locationAccuracy") || null,
    locationCapturedAt: formData.get("locationCapturedAt"),
    visitPurposeId: formData.get("visitPurposeId"),
    otherPurpose: formData.get("otherPurpose") || null,
    referralSourceId: formData.get("referralSourceId"),
    otherReferral: formData.get("otherReferral") || null,
    consentAccepted: formData.get("consentAccepted"),
  };

  const parsed = guestbookFieldsSchema.safeParse(rawFields);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || "form");
      fieldErrors[key] = [...(fieldErrors[key] || []), issue.message];
    }
    return {
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: parsed.error.issues[0]?.message || "Periksa kembali data formulir Anda.",
        fieldErrors,
      },
    };
  }

  // Validasi file foto di sisi server
  const photoEntry = formData.get("photo");
  if (!(photoEntry instanceof File) || photoEntry.size === 0) {
    return {
      success: false,
      error: {
        code: "PHOTO_REQUIRED",
        message: "Foto pengunjung wajib diambil atau diunggah.",
      },
    };
  }

  const settings = await getSiteSettingsMap();
  const maxBytes = settings.max_visitor_photo_mb * 1024 * 1024;
  if (photoEntry.size > maxBytes) {
    return {
      success: false,
      error: {
        code: "PHOTO_TOO_LARGE",
        message: `Ukuran foto melebihi batas maksimal ${settings.max_visitor_photo_mb} MB.`,
      },
    };
  }

  const arrayBuffer = await photoEntry.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const detectedMime = detectImageMimeFromBytes(buffer);

  if (
    !detectedMime ||
    !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(detectedMime)
  ) {
    return {
      success: false,
      error: {
        code: "INVALID_PHOTO_FORMAT",
        message: "Format foto tidak didukung. Gunakan file JPG, JPEG, PNG, atau WebP yang valid.",
      },
    };
  }

  // Pastikan purpose & referral aktif di database
  const [purposeRow] = await db
    .select()
    .from(visitPurposes)
    .where(
      and(
        eq(visitPurposes.id, parsed.data.visitPurposeId),
        eq(visitPurposes.isActive, true)
      )
    )
    .limit(1);

  if (!purposeRow) {
    return {
      success: false,
      error: {
        code: "INVALID_PURPOSE",
        message: "Kategori alasan kunjungan tidak tersedia atau sudah dinonaktifkan.",
      },
    };
  }

  if (
    purposeRow.name.toLowerCase().includes("lainnya") &&
    (!parsed.data.otherPurpose || parsed.data.otherPurpose.trim().length < 2)
  ) {
    return {
      success: false,
      error: {
        code: "OTHER_PURPOSE_REQUIRED",
        message: "Harap tuliskan alasan kunjungan Anda secara spesifik.",
      },
    };
  }

  const [referralRow] = await db
    .select()
    .from(referralSources)
    .where(
      and(
        eq(referralSources.id, parsed.data.referralSourceId),
        eq(referralSources.isActive, true)
      )
    )
    .limit(1);

  if (!referralRow) {
    return {
      success: false,
      error: {
        code: "INVALID_REFERRAL",
        message: "Pilihan sumber informasi tidak tersedia atau sudah dinonaktifkan.",
      },
    };
  }

  if (
    referralRow.name.toLowerCase().includes("lainnya") &&
    (!parsed.data.otherReferral || parsed.data.otherReferral.trim().length < 2)
  ) {
    return {
      success: false,
      error: {
        code: "OTHER_REFERRAL_REQUIRED",
        message: "Harap tuliskan sumber informasi Anda secara spesifik.",
      },
    };
  }

  // Upload foto privat ke Cloudinary + kompensasi jika insert DB gagal
  let uploadedPublicId = "";
  try {
    const uploaded = await uploadPrivateVisitorPhoto(buffer);
    uploadedPublicId = uploaded.publicId;

    const now = new Date();
    const [inserted] = await db
      .insert(visitors)
      .values({
        name: parsed.data.name,
        origin: parsed.data.origin,
        photoUrl: uploaded.secureUrl,
        photoPublicId: uploaded.publicId,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        locationAccuracy: parsed.data.locationAccuracy ?? null,
        locationCapturedAt: new Date(parsed.data.locationCapturedAt),
        visitPurposeId: parsed.data.visitPurposeId,
        referralSourceId: parsed.data.referralSourceId,
        otherPurpose: parsed.data.otherPurpose || null,
        otherReferral: parsed.data.otherReferral || null,
        visitedAt: now,
        consentAt: now,
      })
      .returning({
        id: visitors.id,
        name: visitors.name,
        origin: visitors.origin,
        visitedAt: visitors.visitedAt,
      });

    revalidatePath("/admin/dashboard");
    revalidatePath("/admin/visitors");

    return {
      success: true,
      data: {
        visitorId: inserted.id,
        name: inserted.name,
        origin: inserted.origin,
        visitedAt: inserted.visitedAt.toISOString(),
      },
    };
  } catch (err) {
    if (uploadedPublicId) {
      await deleteCloudinaryAsset(uploadedPublicId, "authenticated");
    }
    console.error("Gagal menyimpan kunjungan guestbook:", err);
    return {
      success: false,
      error: {
        code: "SUBMISSION_FAILED",
        message:
          "Terjadi gangguan saat menyimpan catatan kunjungan Anda. Silakan periksa koneksi dan coba kembali.",
      },
    };
  }
}
