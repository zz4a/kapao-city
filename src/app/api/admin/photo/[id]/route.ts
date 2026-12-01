import { z } from "zod";
import { requireAdmin, AuthError } from "@/lib/auth/guard";
import { signedVisitorUrl } from "@/lib/cloudinary";
import { getVisitorPhotoId } from "@/services/visitor.service";

export const dynamic = "force-dynamic";
const WIDTHS = new Set([160, 480, 900, 1600]);

/** Proxy foto pengunjung: hanya admin; URL bertanda tangan Cloudinary tidak pernah dikirim ke browser. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin("viewer");
    const { id } = await ctx.params;
    if (!z.string().uuid().safeParse(id).success) return new Response("Not found", { status: 404 });

    const w = Number(new URL(req.url).searchParams.get("w") ?? 900);
    const publicId = await getVisitorPhotoId(id);
    if (!publicId) return new Response("Not found", { status: 404 });

    const upstream = await fetch(signedVisitorUrl(publicId, WIDTHS.has(w) ? w : 900));
    if (!upstream.ok || !upstream.body) return new Response("Foto tidak tersedia", { status: 502 });

    return new Response(upstream.body, {
      headers: {
        "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
        "Cache-Control": "private, max-age=300",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    if (e instanceof AuthError) return new Response("Unauthorized", { status: e.code === "FORBIDDEN" ? 403 : 401 });
    console.error("[photo]", e);
    return new Response("Server error", { status: 500 });
  }
}
