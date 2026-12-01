import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { env } from "@/lib/env";

let configured = false;
function client() {
  if (!configured) {
    const e = env();
    cloudinary.config({
      cloud_name: e.CLOUDINARY_CLOUD_NAME,
      api_key: e.CLOUDINARY_API_KEY,
      api_secret: e.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export type UploadKind = "visitor" | "gallery";

/** Foto pengunjung memakai delivery `authenticated` (tidak bisa dibuka lewat URL biasa). */
export async function uploadImage(buffer: Buffer, kind: UploadKind) {
  const c = client();
  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    const stream = c.uploader.upload_stream(
      {
        folder: kind === "visitor" ? "kapao/visitors" : "kapao/gallery",
        type: kind === "visitor" ? "authenticated" : "upload",
        resource_type: "image",
        overwrite: false,
      },
      (err, res) => {
        if (err || !res) return reject(err ?? new Error("Upload gagal"));
        resolve({ url: res.secure_url, publicId: res.public_id });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteImage(publicId: string, kind: UploadKind) {
  try {
    await client().uploader.destroy(publicId, {
      type: kind === "visitor" ? "authenticated" : "upload",
      resource_type: "image",
      invalidate: true,
    });
    return true;
  } catch (e) {
    console.error("[cloudinary] gagal menghapus", publicId, e);
    return false;
  }
}

/** URL bertanda tangan untuk foto privat; hanya dipakai di server (proxy admin). */
export function signedVisitorUrl(publicId: string, width: number) {
  return client().url(publicId, {
    type: "authenticated",
    sign_url: true,
    secure: true,
    resource_type: "image",
    transformation: [{ width, crop: "limit", quality: "auto", fetch_format: "auto" }],
  });
}
