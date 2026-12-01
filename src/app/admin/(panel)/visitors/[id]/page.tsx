import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { z } from "zod";
import { deleteVisitorAction, updateVisitorAction } from "@/actions/visitors";
import { PageHeader, Panel } from "@/components/admin/ui";
import { ActionForm, Field, Input, Select } from "@/components/ui/action-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { requirePageAdmin } from "@/lib/auth/guard";
import { formatDateTime, mapsUrl } from "@/lib/utils";
import { listTaxonomy } from "@/services/taxonomy.service";
import { getVisitor } from "@/services/visitor.service";

export const metadata: Metadata = { title: "Detail pengunjung" };

export default async function VisitorDetail({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requirePageAdmin("viewer");
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const [v, purposes, referrals] = await Promise.all([getVisitor(id), listTaxonomy("purpose"), listTaxonomy("referral")]);
  if (!v) notFound();
  const canEdit = admin.role !== "viewer";

  const rows: [string, React.ReactNode][] = [
    ["Waktu kunjungan", formatDateTime(v.visitedAt)],
    ["Koordinat", <>{v.latitude}, {v.longitude} <a className="ml-2 inline-flex items-center gap-1 text-primary underline-offset-4 hover:underline" href={mapsUrl(v.latitude, v.longitude)} target="_blank" rel="noopener noreferrer">Buka peta <ExternalLink size={13} /></a></>],
    ["Akurasi lokasi", v.accuracy != null ? `±${Math.round(v.accuracy)} m` : "—"],
    ["Lokasi diambil", formatDateTime(v.capturedAt)],
    ["Alasan kunjungan", v.otherPurpose ? `${v.purpose}: ${v.otherPurpose}` : v.purpose],
    ["Sumber informasi", v.otherReferral ? `${v.referral}: ${v.otherReferral}` : v.referral],
    ["Persetujuan data", formatDateTime(v.consentAt)],
    ["Data dibuat", formatDateTime(v.createdAt)],
  ];

  return (
    <>
      <Link href="/admin/visitors" className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-fg"><ArrowLeft size={16} /> Semua pengunjung</Link>
      <PageHeader title={v.name} description={v.origin}
        actions={canEdit ? <ConfirmButton action={deleteVisitorAction.bind(null, v.id)} redirectTo="/admin/visitors" title="Hapus data kunjungan?" description={`Data dan foto ${v.name} akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.`}>Hapus data</ConfirmButton> : null} />

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/admin/photo/${v.id}?w=900`} alt={`Foto ${v.name}`} className="w-full rounded-[28px] bg-elevated object-cover" />
        </div>
        <div className="space-y-6 lg:col-span-3">
          <Panel>
            <dl className="divide-y divide-outline text-sm">
              {rows.map(([k, val]) => (
                <div key={k} className="flex flex-col gap-1 py-3 sm:flex-row sm:justify-between sm:gap-6"><dt className="text-muted">{k}</dt><dd className="font-medium sm:text-right">{val}</dd></div>
              ))}
            </dl>
          </Panel>
          {canEdit && (
            <Panel title="Edit data">
              <ActionForm action={updateVisitorAction} submitLabel="Simpan perubahan" className="space-y-4">
                <input type="hidden" name="id" value={v.id} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field name="name" label="Nama"><Input name="name" defaultValue={v.name} required /></Field>
                  <Field name="origin" label="Asal"><Input name="origin" defaultValue={v.origin} required /></Field>
                  <Field name="visitPurposeId" label="Alasan kunjungan"><Select name="visitPurposeId" defaultValue={v.visitPurposeId}>{purposes.map((p) => <option key={p.id} value={p.id}>{p.name}{p.isActive ? "" : " (nonaktif)"}</option>)}</Select></Field>
                  <Field name="referralSourceId" label="Sumber informasi"><Select name="referralSourceId" defaultValue={v.referralSourceId}>{referrals.map((p) => <option key={p.id} value={p.id}>{p.name}{p.isActive ? "" : " (nonaktif)"}</option>)}</Select></Field>
                  <Field name="otherPurpose" label="Detail alasan"><Input name="otherPurpose" defaultValue={v.otherPurpose ?? ""} /></Field>
                  <Field name="otherReferral" label="Detail sumber"><Input name="otherReferral" defaultValue={v.otherReferral ?? ""} /></Field>
                </div>
              </ActionForm>
            </Panel>
          )}
        </div>
      </div>
    </>
  );
}
