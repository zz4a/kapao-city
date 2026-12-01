"use server";

import { fail, ok, type ActionResult } from "@/lib/result";
import { fieldErrors, guestbookSchema } from "@/lib/validations";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { readImageFile } from "@/lib/file-check";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import { getSettings } from "@/services/settings.service";
import { listTaxonomy } from "@/services/taxonomy.service";
import { createVisitor } from "@/services/visitor.service";

const round5 = (n: number) => Math.round(n * 1e5) / 1e5; // ±1 m: tidak lebih presisi dari yang diperlukan

export async function submitGuestbook(fd: FormData): Promise<ActionResult> {
  try {
    const ip = await clientIp();
    const rl = rateLimit(`guestbook:${ip}`, 6, 10 * 60_000);
    if (!rl.allowed) return fail("RATE_LIMIT", `Terlalu banyak pengiriman. Coba lagi dalam ${Math.ceil(rl.retryAfterSec / 60)} menit.`);

    const raw = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
    const parsed = guestbookSchema.safeParse(raw);
    if (!parsed.success) return fail("VALIDATION", "Periksa kembali isian formulir.", fieldErrors(parsed.error));
    const v = parsed.data;
    if (v.website) return ok(); // honeypot terisi: bot, abaikan diam-diam

    const captured = new Date(v.capturedAt).getTime();
    const age = Date.now() - captured;
    if (Number.isNaN(captured) || age > 60 * 60_000 || age < -5 * 60_000)
      return fail("LOCATION_STALE", "Lokasi sudah kedaluwarsa. Ambil lokasi terbaru lalu kirim kembali.", { location: "Ambil ulang lokasi." });

    const [settings, purposes, referrals] = await Promise.all([getSettings(), listTaxonomy("purpose", true), listTaxonomy("referral", true)]);
    const purpose = purposes.find((p) => p.id === v.visitPurposeId);
    const referral = referrals.find((p) => p.id === v.referralSourceId);
    if (!purpose) return fail("VALIDATION", "Alasan kunjungan tidak valid.", { visitPurposeId: "Pilih alasan kunjungan." });
    if (!referral) return fail("VALIDATION", "Sumber informasi tidak valid.", { referralSourceId: "Pilih sumber informasi." });
    if (purpose.requiresDetail && !v.otherPurpose) return fail("VALIDATION", "Jelaskan alasan kunjungan Anda.", { otherPurpose: "Wajib diisi." });
    if (referral.requiresDetail && !v.otherReferral) return fail("VALIDATION", "Jelaskan sumber informasi Anda.", { otherReferral: "Wajib diisi." });

    const file = fd.get("photo");
    const img = await readImageFile(file as File, settings.preferences.maxVisitorPhotoMb);
    if (!img.ok) return fail("PHOTO_INVALID", img.error, { photo: img.error });

    let uploaded: { url: string; publicId: string };
    try {
      uploaded = await uploadImage(img.buffer, "visitor");
    } catch (e) {
      console.error("[guestbook] upload gagal", e);
      return fail("UPLOAD_FAILED", "Foto gagal diunggah. Periksa koneksi lalu coba lagi.");
    }

    try {
      const { created } = await createVisitor({
        name: v.name,
        origin: v.origin,
        photoUrl: uploaded.url,
        photoPublicId: uploaded.publicId,
        latitude: round5(v.latitude),
        longitude: round5(v.longitude),
        locationAccuracy: v.accuracy ?? null,
        locationCapturedAt: new Date(captured),
        visitPurposeId: purpose.id,
        referralSourceId: referral.id,
        otherPurpose: purpose.requiresDetail ? v.otherPurpose : null,
        otherReferral: referral.requiresDetail ? v.otherReferral : null,
        consentAt: new Date(),
        submissionKey: v.submissionKey,
      });
      // Kiriman ganda dengan kunci sama: data sudah ada, buang unggahan duplikat.
      if (!created) await deleteImage(uploaded.publicId, "visitor");
    } catch (e) {
      console.error("[guestbook] simpan gagal", e);
      await deleteImage(uploaded.publicId, "visitor"); // kompensasi agar tidak ada file yatim
      return fail("DB_ERROR", "Data belum tersimpan karena gangguan server. Silakan coba lagi.");
    }
    return ok(undefined, "Kunjungan berhasil dicatat.");
  } catch (e) {
    console.error("[guestbook]", e);
    return fail("SERVER_ERROR", "Terjadi gangguan pada server. Coba lagi sebentar lagi.");
  }
}
