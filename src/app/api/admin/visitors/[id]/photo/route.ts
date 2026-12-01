import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/guard";
import { getVisitorById } from "@/services/visitor.service";
import { getSignedVisitorPhotoUrl } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

/**
 * Proxy privat berautentikasi untuk foto pengunjung.
 * Memastikan foto pengunjung tidak pernah memiliki URL publik permanen.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const visitor = await getVisitorById(id);
  if (!visitor) {
    return NextResponse.json({ error: "Visitor not found" }, { status: 404 });
  }

  if (visitor.photoPublicId) {
    const signedUrl = getSignedVisitorPhotoUrl(visitor.photoPublicId);
    return NextResponse.redirect(signedUrl, {
      status: 302,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
      },
    });
  }

  return NextResponse.redirect(visitor.photoUrl, { status: 302 });
}
