import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth/guard";
import { listAllVisitorsForExport } from "@/services/visitor.service";
import { recordAuditLog } from "@/services/audit.service";

export const dynamic = "force-dynamic";

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const rows = await listAllVisitorsForExport({
    search: searchParams.get("search") || undefined,
    purposeId: searchParams.get("purposeId") || undefined,
    referralId: searchParams.get("referralId") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
  });

  const headers = [
    "ID Kunjungan",
    "Nama Pengunjung",
    "Asal",
    "Alasan Kunjungan",
    "Keterangan Alasan Lainnya",
    "Sumber Informasi",
    "Keterangan Sumber Lainnya",
    "Latitude",
    "Longitude",
    "Akurasi Lokasi (m)",
    "Waktu Lokasi Diambil (UTC)",
    "Waktu Kunjungan (UTC)",
    "Waktu Persetujuan Privasi (UTC)",
  ];

  const csvLines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.id,
        r.name,
        r.origin,
        r.visitPurposeName,
        r.otherPurpose,
        r.referralSourceName,
        r.otherReferral,
        r.latitude,
        r.longitude,
        r.locationAccuracy,
        r.locationCapturedAt.toISOString(),
        r.visitedAt.toISOString(),
        r.consentAt.toISOString(),
      ]
        .map(escapeCsvCell)
        .join(",")
    ),
  ];

  await recordAuditLog({
    adminId: session.sub,
    action: "EXPORT_VISITORS_CSV",
    entityType: "visitor",
    metadata: { exportedRows: rows.length },
  });

  const fileDate = new Date().toISOString().slice(0, 10);
  return new NextResponse(csvLines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="kapao-city-visitors-${fileDate}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
