import Link from "next/link";
import { PageHeader, Panel, BarList, Empty } from "@/components/admin/ui";
import { requirePageAdmin } from "@/lib/auth/guard";
import { formatDateTime } from "@/lib/utils";
import { getDashboardData } from "@/services/analytics.service";

export default async function Dashboard() {
  await requirePageAdmin("viewer");
  const d = await getDashboardData();
  const max = Math.max(1, ...d.series.map((s) => s.n));
  const stats = [
    { label: "Total pengunjung", v: d.totals.total },
    { label: "Hari ini", v: d.totals.today },
    { label: "Minggu ini", v: d.totals.week },
    { label: "Bulan ini", v: d.totals.month },
  ];

  return (
    <>
      <PageHeader title="Ringkasan kunjungan" description="Statistik dihitung dari data kunjungan yang tersimpan, dengan zona waktu WIB." />

      <dl className="grid grid-cols-2 gap-y-8 border-y border-outline py-8 md:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className={i ? "md:border-l md:border-outline md:pl-8" : ""}>
            <dd className="font-display text-5xl font-extrabold tabular-nums sm:text-6xl">{s.v}</dd>
            <dt className="mt-1 text-sm text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid gap-6 lg:grid-cols-5">
        <Panel title="Kunjungan 30 hari terakhir" className="lg:col-span-3">
          {d.totals.total === 0 ? (
            <Empty>Belum ada kunjungan tercatat.</Empty>
          ) : (
            <figure>
              <svg viewBox="0 0 300 100" className="h-44 w-full" role="img" aria-label="Grafik batang jumlah kunjungan per hari selama 30 hari terakhir" preserveAspectRatio="none">
                {d.series.map((s, i) => {
                  const h = (s.n / max) * 90;
                  return <rect key={s.day} x={i * 10 + 1.5} y={96 - h} width={7} height={Math.max(h, s.n ? 2 : 0.8)} rx={2} fill="var(--primary)" opacity={s.n ? 1 : 0.25}><title>{`${s.day}: ${s.n} kunjungan`}</title></rect>;
                })}
              </svg>
              <figcaption className="mt-2 flex justify-between text-xs text-muted"><span>{d.series[0].day}</span><span>Puncak harian: {max}</span><span>{d.series[29].day}</span></figcaption>
            </figure>
          )}
        </Panel>
        <Panel title="Aktivitas terbaru" className="lg:col-span-2">
          {d.recent.length === 0 ? <Empty>Belum ada aktivitas.</Empty> : (
            <ul className="divide-y divide-outline">
              {d.recent.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/visitors/${r.id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-primary">
                    <span className="min-w-0"><strong className="block truncate">{r.name}</strong><span className="text-muted">{r.origin}</span></span>
                    <time className="shrink-0 text-xs text-muted">{formatDateTime(r.visitedAt)}</time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Alasan kunjungan" className="lg:col-span-3"><BarList rows={d.byPurpose} /></Panel>
        <Panel title="Sumber informasi" className="lg:col-span-2"><BarList rows={d.byReferral} /></Panel>
      </div>
    </>
  );
}
