import React from "react";
import Link from "next/link";
import { Download, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { listVisitorsPaginated } from "@/services/visitor.service";
import { listAllTaxonomies } from "@/services/settings.service";
import { formatDateTimeID } from "@/lib/utils";
import { VisitorRowActions } from "@/components/admin/visitors-table-actions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Manajemen Pengunjung",
};

export default async function AdminVisitorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const page = Number(params.page || 1) || 1;
  const search = typeof params.search === "string" ? params.search : "";
  const purposeId = typeof params.purposeId === "string" ? params.purposeId : "";
  const referralId = typeof params.referralId === "string" ? params.referralId : "";
  const dateFrom = typeof params.dateFrom === "string" ? params.dateFrom : "";
  const dateTo = typeof params.dateTo === "string" ? params.dateTo : "";

  const [result, taxonomies] = await Promise.all([
    listVisitorsPaginated({
      page,
      pageSize: 15,
      search,
      purposeId,
      referralId,
      dateFrom,
      dateTo,
    }),
    listAllTaxonomies(),
  ]);

  const exportQuery = new URLSearchParams();
  if (search) exportQuery.set("search", search);
  if (purposeId) exportQuery.set("purposeId", purposeId);
  if (referralId) exportQuery.set("referralId", referralId);
  if (dateFrom) exportQuery.set("dateFrom", dateFrom);
  if (dateTo) exportQuery.set("dateTo", dateTo);

  const buildPageHref = (targetPage: number) => {
    const q = new URLSearchParams(exportQuery);
    q.set("page", String(targetPage));
    return `/admin/visitors?${q.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
            Arsip Tamu
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
            Manajemen Pengunjung ({result.total})
          </h1>
        </div>

        <a
          href={`/api/admin/export?${exportQuery.toString()}`}
          className="m3-primary-btn inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-semibold sm:self-auto"
        >
          <Download className="h-4 w-4" />
          <span>Ekspor CSV</span>
        </a>
      </div>

      {/* Filter & Search Bar */}
      <form
        method="GET"
        action="/admin/visitors"
        className="m3-surface grid grid-cols-1 gap-3 rounded-3xl p-5 sm:grid-cols-2 lg:grid-cols-6"
      >
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="Cari nama pengunjung..."
            className="m3-input w-full py-2.5 pr-4 pl-10 text-xs"
          />
        </div>

        <select
          name="purposeId"
          defaultValue={purposeId}
          aria-label="Filter alasan kunjungan"
          className="m3-input px-3.5 py-2.5 text-xs"
        >
          <option value="">Semua Alasan</option>
          {taxonomies.purposes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          name="referralId"
          defaultValue={referralId}
          aria-label="Filter sumber informasi"
          className="m3-input px-3.5 py-2.5 text-xs"
        >
          <option value="">Semua Sumber</option>
          {taxonomies.referrals.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          name="dateFrom"
          defaultValue={dateFrom}
          aria-label="Dari tanggal"
          className="m3-input px-3 py-2.5 text-xs"
        />

        <div className="flex gap-2">
          <input
            type="date"
            name="dateTo"
            defaultValue={dateTo}
            aria-label="Sampai tanggal"
            className="m3-input min-w-0 flex-1 px-3 py-2.5 text-xs"
          />
          <button
            type="submit"
            title="Terapkan Filter"
            className="m3-primary-btn inline-flex items-center justify-center rounded-2xl px-4 py-2.5 text-xs font-semibold"
          >
            <Filter className="h-4 w-4" />
          </button>
        </div>
      </form>

      {/* Visitors Table */}
      <div className="m3-surface overflow-hidden rounded-3xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--outline-subtle)] bg-[var(--surface-elevated)] text-xs font-semibold text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-3.5">Pengunjung</th>
                <th className="px-5 py-3.5">Asal</th>
                <th className="px-5 py-3.5">Alasan Kunjungan</th>
                <th className="px-5 py-3.5">Sumber Info</th>
                <th className="px-5 py-3.5">Waktu Kunjungan</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--outline-subtle)]">
              {result.items.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-sm text-[var(--text-secondary)]"
                  >
                    Tidak ada data pengunjung yang sesuai filter pencarian.
                  </td>
                </tr>
              ) : (
                result.items.map((v) => (
                  <tr
                    key={v.id}
                    className="transition-colors hover:bg-[var(--surface-elevated)]/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/admin/visitors/${v.id}/photo`}
                          alt={v.name}
                          className="h-10 w-10 shrink-0 rounded-full border border-[var(--outline-subtle)] object-cover"
                        />
                        <span className="font-semibold text-[var(--text-primary)]">
                          {v.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      {v.origin}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className="rounded-full bg-[var(--primary-container)] px-2.5 py-1 font-medium text-[var(--on-primary-container)]">
                        {v.visitPurposeName}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      {v.referralSourceName}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[var(--text-secondary)]">
                      {formatDateTimeID(v.visitedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <VisitorRowActions visitorId={v.id} visitorName={v.name} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {result.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-[var(--outline-subtle)] px-5 py-3.5 text-xs">
            <span className="text-[var(--text-secondary)]">
              Halaman {result.page} dari {result.totalPages}
            </span>
            <div className="flex items-center gap-2">
              {result.page > 1 && (
                <Link
                  href={buildPageHref(result.page - 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--outline)] px-3 py-1.5 font-medium"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Sebelumnya</span>
                </Link>
              )}
              {result.page < result.totalPages && (
                <Link
                  href={buildPageHref(result.page + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--outline)] px-3 py-1.5 font-medium"
                >
                  <span>Berikutnya</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
