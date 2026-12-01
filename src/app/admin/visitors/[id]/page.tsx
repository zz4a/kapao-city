import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin, ShieldCheck, Clock } from "lucide-react";
import { getVisitorById } from "@/services/visitor.service";
import { listAllTaxonomies } from "@/services/settings.service";
import { formatCoordinates, formatDateTimeID } from "@/lib/utils";
import { VisitorDetailEditor } from "@/components/admin/visitor-detail-editor";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Detail Pengunjung",
};

export default async function AdminVisitorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [visitor, taxonomies] = await Promise.all([
    getVisitorById(id),
    listAllTaxonomies(),
  ]);

  if (!visitor) {
    notFound();
  }

  const googleMapsUrl = `https://www.google.com/maps?q=${visitor.latitude},${visitor.longitude}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${visitor.latitude}&mlon=${visitor.longitude}#map=17/${visitor.latitude}/${visitor.longitude}`;

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/visitors"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar Pengunjung</span>
        </Link>
        <h1 className="font-display mt-2 text-2xl font-bold sm:text-3xl">
          Detail Kunjungan: {visitor.name}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Private Photo & Geolocation Telemetry */}
        <div className="space-y-6 lg:col-span-5">
          <div className="m3-surface overflow-hidden rounded-3xl p-4">
            <div className="overflow-hidden rounded-2xl bg-black">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/admin/visitors/${visitor.id}/photo`}
                alt={`Dokumentasi ${visitor.name}`}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>Disajikan via endpoint privat berautentikasi (Signed Delivery).</span>
            </p>
          </div>

          <div className="m3-surface space-y-4 rounded-3xl p-5">
            <h2 className="font-display flex items-center gap-2 text-base font-bold">
              <MapPin className="h-4 w-4 text-[var(--primary)]" />
              <span>Telemetri Lokasi GPS</span>
            </h2>

            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Koordinat</dt>
                <dd className="font-mono font-semibold">
                  {formatCoordinates(visitor.latitude, visitor.longitude)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Raw Lat / Lng</dt>
                <dd className="font-mono">
                  {visitor.latitude.toFixed(6)}, {visitor.longitude.toFixed(6)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Akurasi Sensor</dt>
                <dd className="font-medium">
                  {visitor.locationAccuracy !== null
                    ? `±${Math.round(visitor.locationAccuracy)} meter`
                    : "Tidak tersedia"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-secondary)]">Waktu Lokasi Diambil</dt>
                <dd>{formatDateTimeID(visitor.locationCapturedAt)}</dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="m3-primary-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
              >
                <span>Buka di Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={osmUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--outline)] px-4 py-2 text-xs font-semibold hover:bg-[var(--surface-elevated)]"
              >
                <span>OpenStreetMap</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Metadata & Edit Form */}
        <div className="space-y-6 lg:col-span-7">
          <div className="m3-surface rounded-3xl p-6">
            <h2 className="font-display mb-4 flex items-center gap-2 text-base font-bold">
              <Clock className="h-4 w-4 text-[var(--primary)]" />
              <span>Metadata Kunjungan</span>
            </h2>
            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-[var(--text-secondary)]">ID Rekaman</dt>
                <dd className="mt-0.5 font-mono">{visitor.id}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">Waktu Persetujuan Privasi</dt>
                <dd className="mt-0.5">{formatDateTimeID(visitor.consentAt)}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">Dibuat Pada</dt>
                <dd className="mt-0.5">{formatDateTimeID(visitor.createdAt)}</dd>
              </div>
              <div>
                <dt className="text-[var(--text-secondary)]">Pembaruan Terakhir</dt>
                <dd className="mt-0.5">{formatDateTimeID(visitor.updatedAt)}</dd>
              </div>
            </dl>
          </div>

          <VisitorDetailEditor
            visitor={visitor}
            purposes={taxonomies.purposes}
            referrals={taxonomies.referrals}
          />
        </div>
      </div>
    </div>
  );
}
