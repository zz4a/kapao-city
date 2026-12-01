import { requireAdmin, AuthError } from "@/lib/auth/guard";
import { visitorFilterSchema } from "@/lib/validations";
import { audit } from "@/services/audit.service";
import { exportVisitors } from "@/services/visitor.service";
import { dayKey } from "@/lib/utils";

export const dynamic = "force-dynamic";

// Mencegah CSV/formula injection di Excel/Sheets.
const cell = (v: unknown) => {
  let s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

export async function GET(req: Request) {
  try {
    const admin = await requireAdmin("admin");
    const sp = Object.fromEntries(new URL(req.url).searchParams);
    const f = visitorFilterSchema.partial().parse(sp);
    const rows = await exportVisitors(f);
    await audit(admin.id, "visitor.export", "visitor", null, { rows: rows.length, filter: f });

    const head = ["Nama", "Asal", "Waktu kunjungan", "Alasan kunjungan", "Detail alasan", "Sumber informasi", "Detail sumber", "Latitude", "Longitude"];
    const lines = rows.map((r) =>
      [r.name, r.origin, r.visitedAt, r.purpose, r.otherPurpose, r.referral, r.otherReferral, r.latitude, r.longitude].map(cell).join(","),
    );
    const csv = "\uFEFF" + [head.map(cell).join(","), ...lines].join("\r\n");
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="kunjungan-kapao-${dayKey(new Date())}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof AuthError) return new Response("Unauthorized", { status: e.code === "FORBIDDEN" ? 403 : 401 });
    console.error("[export]", e);
    return new Response("Server error", { status: 500 });
  }
}
