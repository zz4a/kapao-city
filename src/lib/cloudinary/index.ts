import "server-only";
import dns from "node:dns";
import net from "node:net";
import { v2 as cloudinary } from "cloudinary";

dns.setDefaultResultOrder("ipv4first");
if (typeof net.setDefaultAutoSelectFamily === "function") {
  net.setDefaultAutoSelectFamily(false);
}

let configured = false;

function ensureCloudinary() {
  if (configured) return;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Kredensial Cloudinary belum lengkap pada .env.local.");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  configured = true;
}

export interface UploadedAsset {
  secureUrl: string;
  publicId: string;
}

export async function uploadPrivateVisitorPhoto(buffer: Buffer): Promise<UploadedAsset> {
  ensureCloudinary();
  const dataUri = `data:image/jpeg;base64,${buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: "kapao/visitors",
    resource_type: "image",
    type: "authenticated",
    access_mode: "authenticated",
    timeout: 60000,
    transformation: [
      { width: 1600, height: 1600, crop: "limit" },
      { quality: "auto:good", fetch_format: "auto" },
    ],
  });
  return { secureUrl: result.secure_url, publicId: result.public_id };
}

export async function uploadPublicGalleryImage(buffer: Buffer): Promise<UploadedAsset> {
  ensureCloudinary();
  const dataUri = `data:image/jpeg;base64,${buffer.toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder: "kapao/gallery",
    resource_type: "image",
    type: "upload",
    timeout: 60000,
    transformation: [
      { width: 2200, height: 1600, crop: "limit" },
      { quality: "auto:best", fetch_format: "auto" },
    ],
  });
  return { secureUrl: result.secure_url, publicId: result.public_id };
}

export function getSignedVisitorPhotoUrl(publicId: string): string {
  ensureCloudinary();
  const expiresAt = Math.floor(Date.now() / 1000) + 60 * 10;
  return cloudinary.url(publicId, {
    resource_type: "image",
    type: "authenticated",
    sign_url: true,
    expires_at: expiresAt,
    secure: true,
    transformation: [{ width: 1200, crop: "limit", quality: "auto" }],
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  deliveryType: "authenticated" | "upload" = "authenticated"
): Promise<void> {
  if (!publicId) return;
  try {
    ensureCloudinary();
    await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      type: deliveryType,
      invalidate: true,
    });
  } catch (err) {
    console.error("Gagal membersihkan asset Cloudinary:", publicId, err);
  }
}