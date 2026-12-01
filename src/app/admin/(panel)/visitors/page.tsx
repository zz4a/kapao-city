import Link from "next/link";
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PageHeader, Empty } from "@/components/admin/ui";
import { buttonStyles } from "@/components/ui/button";
import { requirePageAdmin } from "@/lib/auth/guard";
import { formatDateTime } from "@/lib/utils";
import { visitorFilterSchema } from "@/lib/validations";
import { listTaxonomy } from "@/services/taxonomy.service";
import { listVisitors } from "@/services/visitor.service";

export const metadata: Metadata = { title: "Pengunjung" };

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requirePageAdmin("viewer");
  const raw = await searchParams;
  const clean = Object.fromEntries(Object.entries(raw).filter(([, v]) => v));
  const parsed = visitorFilterSchema.safeParse(clean);
  const f = parsed.success ? parsed.data : visitorFilterSchema.parse({});
  const [{ rows, total, pages }, purposes, referrals] = await Promise.all([listVisitors(f), listTaxonomy("purpose"), listTaxonomy("referral")]);

  const qs = (page: number) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ q: f.q, from: f.from, to: f.to, purpose: f.purpose, referral: f.referral })) if (v) p.set(k, v);
    if (page > 1) p.set("page", String(page));
    const s = p.toString();
    return s ? `?${s}` : "";
  };
  const exportQs = qs(1);

  return (
    <>
      <PageHeader title="Pengunjung" description={`${total} kunjungan${total ? ` · halaman ${f.page} dari ${pages}` : ""}`}
        actions={<a href={`/api/admin/export${exportQs}`} className={buttonStyles({ variant: "tonal", size: "sm" })}><Download size={15} /> Ekspor CSV</a>} />

      <form method="get" className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input name="q" defaultValue={f.q} placeholder="Cari nama…" aria-label="Cari nama" className="field lg:col-span-2" />
        <input type="date" name="from" defaultValue={f.from} aria-label="Dari tanggal" className="field" />
        <input type="date" name="to" defaultValue={f.to} aria-label="Sampai tanggal" className="field" />
        <select name="purpose" defaultValue={f.purpose ?? ""} aria-label="Alasan kunjungan" className="field">
          <option value="">Semua alasan</option>
          {purposes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select name="referral" defaultValue={f.referral ?? ""} aria-label="Sumber informasi" className="field">
          <option value="">Semua sumber</option>
          {referrals.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={buttonStyles({ size: "sm" })}>Terapkan filter</button>
          <Link href="/admin/visitors" className={buttonStyles({ variant: "ghost", size: "sm" })}>Atur ulang</Link>
        </div>
      </form>

      {rows.length === 0 ? <Empty>{Object.keys(clean).length ? "Tidak ada kunjungan yang cocok dengan filter." : "Belum ada kunjungan tercatat."}</Empty> : (
        <div className="overflow-x-auto rounded-[28px] border border-outline bg-surface">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b border-outline text-xs text-muted">
              <tr><th className="p-4 font-medium">Pengunjung</th><th className="p-4 font-medium">Alasan</th><th className="p-4 font-medium">Sumber</th><th className="p-4 font-medium">Waktu</th></tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-elevated/50">
                  <td className="p-3">
                    <Link href={`/admin/visitors/${r.id}`} className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/admin/photo/${r.id}?w=160`} alt="" loading="lazy" width={48} height={48} className="size-12 rounded-xl bg-elevated object-cover" />
                      <span><strong className="block">{r.name}</strong><span className="text-muted">{r.origin}</span></span>
                    </Link>
                  </td>
                  <td className="p-3">{r.purpose}{r.otherPurpose ? <span className="block text-xs text-muted">{r.otherPurpose}</span> : null}</td>
                  <td className="p-3">{r.referral}{r.otherReferral ? <span className="block text-xs text-muted">{r.otherReferral}</span> : null}</td>
                  <td className="whitespace-nowrap p-3 text-muted">{formatDateTime(r.visitedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Halaman" className="mt-6 flex items-center justify-between">
          {f.page > 1 ? <Link href={`/admin/visitors${qs(f.page - 1)}`} className={buttonStyles({ variant: "outline", size: "sm" })}>Sebelumnya</Link> : <span />}
          <span className="text-sm text-muted">Halaman {f.page} / {pages}</span>
          {f.page < pages ? <Link href={`/admin/visitors${qs(f.page + 1)}`} className={buttonStyles({ variant: "outline", size: "sm" })}>Berikutnya</Link> : <span />}
        </nav>
      )}
    </>
  );
}
