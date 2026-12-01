import React from "react";
import Link from "next/link";
import {
  Users,
  CalendarCheck,
  CalendarRange,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";
import { getDashboardAnalytics } from "@/services/analytics.service";
import { formatDateTimeID } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard Overview",
};

export default async function AdminDashboardPage() {
  const analytics = await getDashboardAnalytics();
  const maxDaily = Math.max(1, ...analytics.dailyTrend.map((d) => d.count));

  const kpis = [
    {
      label: "Total Pengunjung",
      value: analytics.totalVisitors,
      sub: "Seluruh riwayat tercatat",
      icon: Users,
    },
    {
      label: "Pengunjung Hari Ini",
      value: analytics.todayVisitors,
      sub: "Sejak pukul 00.00 WIB",
      icon: CalendarCheck,
    },
    {
      label: "7 Hari Terakhir",
      value: analytics.weekVisitors,
      sub: "Akumulasi minggu berjalan",
      icon: CalendarRange,
    },
    {
      label: "30 Hari Terakhir",
      value: analytics.monthVisitors,
      sub: "Akumulasi bulan berjalan",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[var(--primary)] uppercase">
            Ringkasan Analitik
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold sm:text-3xl">
            Dashboard Kapao City
          </h1>
        </div>
        <Link
          href="/admin/visitors"
          className="m3-primary-btn inline-flex items-center gap-2 self-start rounded-full px-5 py-2.5 text-xs font-semibold sm:self-auto"
        >
          <span>Kelola Data Pengunjung</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="m3-surface rounded-3xl p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  {kpi.label}
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--primary-container)] text-[var(--primary)]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="font-display mt-3 text-3xl font-bold text-[var(--text-primary)]">
                {kpi.value.toLocaleString("id-ID")}
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* 14-Day Visit Trend Chart */}
      <div className="m3-surface rounded-3xl p-6">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold">
              Tren Kunjungan 14 Hari Terakhir
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Distribusi harian jumlah tamu yang tercatat pada buku tamu digital.
            </p>
          </div>
        </div>

        <div className="grid h-52 grid-cols-14 items-end gap-2 pt-4">
          {analytics.dailyTrend.map((day) => {
            const heightPct = Math.max(8, Math.round((day.count / maxDaily) * 100));
            return (
              <div
                key={day.date}
                className="group flex h-full flex-col items-center justify-end gap-2"
              >
                <span className="text-[11px] font-semibold text-[var(--text-secondary)] opacity-80 group-hover:text-[var(--primary)] group-hover:opacity-100">
                  {day.count}
                </span>
                <div className="flex w-full flex-1 items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${day.label}: ${day.count} pengunjung`}
                    className="w-full rounded-t-xl bg-[var(--primary)]/80 transition-all duration-300 group-hover:bg-[var(--primary)]"
                  />
                </div>
                <span className="text-[10px] text-[var(--text-secondary)]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Purpose & Referral Distributions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="m3-surface rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold">
            Distribusi Alasan Kunjungan
          </h2>
          <div className="mt-5 space-y-4">
            {analytics.purposeDistribution.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Belum ada data kunjungan tercatat.
              </p>
            ) : (
              analytics.purposeDistribution.map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex justify-between text-xs font-medium">
                    <span className="text-[var(--text-primary)]">{item.label}</span>
                    <span className="text-[var(--text-secondary)]">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                    <div
                      style={{ width: `${Math.max(4, item.percentage)}%` }}
                      className="h-full rounded-full bg-[var(--primary)]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="m3-surface rounded-3xl p-6">
          <h2 className="font-display text-lg font-bold">
            Distribusi Sumber Informasi
          </h2>
          <div className="mt-5 space-y-4">
            {analytics.referralDistribution.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                Belum ada data sumber informasi tercatat.
              </p>
            ) : (
              analytics.referralDistribution.map((item) => (
                <div key={item.label}>
                  <div className="mb-1.5 flex justify-between text-xs font-medium">
                    <span className="text-[var(--text-primary)]">{item.label}</span>
                    <span className="text-[var(--text-secondary)]">
                      {item.count} ({item.percentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-elevated)]">
                    <div
                      style={{ width: `${Math.max(4, item.percentage)}%` }}
                      className="h-full rounded-full bg-[var(--secondary)]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Visitor Activity */}
      <div className="m3-surface rounded-3xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Aktivitas Kunjungan Terbaru</h2>
          <Link
            href="/admin/visitors"
            className="text-xs font-semibold text-[var(--primary)] hover:underline"
          >
            Lihat Semua →
          </Link>
        </div>

        {analytics.recentVisitors.length === 0 ? (
          <p className="py-6 text-center text-sm text-[var(--text-secondary)]">
            Belum ada kunjungan tamu yang tercatat.
          </p>
        ) : (
          <div className="divide-y divide-[var(--outline-subtle)]">
            {analytics.recentVisitors.map((v) => (
              <div
                key={v.id}
                className="flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <Link
                    href={`/admin/visitors/${v.id}`}
                    className="font-semibold text-sm text-[var(--text-primary)] hover:text-[var(--primary)]"
                  >
                    {v.name}
                  </Link>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {v.origin} • {v.purposeName} ({v.referralName})
                  </p>
                </div>
                <span className="text-xs text-[var(--text-secondary)]">
                  {formatDateTimeID(v.visitedAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
