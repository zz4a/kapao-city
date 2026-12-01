import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Lapisan pertama: tolak request tanpa sesi valid ke /admin/*.
 * Otorisasi sebenarnya tetap diperiksa lagi di setiap page, Server Action, dan Route Handler.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const isLogin = pathname === "/admin/login";
  const cookieName = process.env.ADMIN_SESSION_COOKIE ?? "kapao_admin_session";
  const token = req.cookies.get(cookieName)?.value;

  let valid = false;
  if (token && process.env.AUTH_SECRET) {
    try {
      await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET), { algorithms: ["HS256"] });
      valid = true;
    } catch {
      valid = false;
    }
  }

  if (pathname.startsWith("/api/admin")) {
    if (!valid) return NextResponse.json({ error: "Tidak diizinkan." }, { status: 401 });
    return NextResponse.next();
  }

  if (!valid && !isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = `?next=${encodeURIComponent(pathname + search)}${token ? "&expired=1" : ""}`;
    return NextResponse.redirect(url);
  }
  if (valid && isLogin) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    url.search = "";
    return NextResponse.redirect(url);
  }
  const res = NextResponse.next();
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
