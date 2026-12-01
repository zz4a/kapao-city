"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, MapPin, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export type Geo = { latitude: number; longitude: number; accuracy: number; capturedAt: string };
type State = { status: "idle" | "loading" | "success" | "error"; geo?: Geo; message?: string };

function explain(err: GeolocationPositionError): string {
  switch (err.code) {
    case err.PERMISSION_DENIED:
      return "Izin lokasi ditolak. Ketuk ikon gembok di bilah alamat browser, izinkan Lokasi, lalu tekan Coba lagi.";
    case err.POSITION_UNAVAILABLE:
      return "Lokasi tidak tersedia. Nyalakan GPS / layanan lokasi perangkat, lalu tekan Coba lagi.";
    case err.TIMEOUT:
      return "Pengambilan lokasi terlalu lama. Pindah ke area dengan sinyal lebih baik, lalu tekan Coba lagi.";
    default:
      return "Lokasi belum dapat diperoleh. Tekan Coba lagi.";
  }
}

export function LocationField({ onChange, error }: { onChange: (g: Geo | null) => void; error?: string }) {
  const [s, setS] = useState<State>({ status: "idle" });

  function capture() {
    if (!("geolocation" in navigator)) {
      setS({ status: "error", message: "Browser atau perangkat ini tidak mendukung lokasi. Gunakan browser lain atau perangkat dengan GPS." });
      onChange(null);
      return;
    }
    if (!window.isSecureContext) {
      setS({ status: "error", message: "Lokasi hanya dapat diakses melalui koneksi aman (HTTPS)." });
      return;
    }
    setS({ status: "loading" });
    onChange(null);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const geo = { latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), capturedAt: new Date(p.timestamp).toISOString() };
        setS({ status: "success", geo });
        onChange(geo);
      },
      (e) => {
        setS({ status: "error", message: explain(e) });
        onChange(null);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  }

  const time = s.geo ? new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: "Asia/Jakarta" }).format(new Date(s.geo.capturedAt)) : "";

  return (
    <div className="rounded-2xl border border-outline bg-bg/60 p-4" aria-live="polite">
      {s.status === "success" && s.geo ? (
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 shrink-0 text-primary" size={20} aria-hidden />
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold">Lokasi berhasil diperoleh</p>
            <p className="mt-0.5 text-muted">
              {s.geo.latitude.toFixed(5)}, {s.geo.longitude.toFixed(5)} · akurasi ±{s.geo.accuracy} m · {time} WIB
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={capture} aria-label="Ambil ulang lokasi">
            <RefreshCw size={14} /> Ulangi
          </Button>
        </div>
      ) : s.status === "loading" ? (
        <p className="flex items-center gap-3 text-sm font-medium">
          <Loader2 className="animate-spin text-primary" size={20} aria-hidden /> Mengambil lokasi… izinkan akses jika browser meminta.
        </p>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3 text-sm">
            {s.status === "error" ? <TriangleAlert className="mt-0.5 shrink-0 text-danger" size={20} aria-hidden /> : <MapPin className="mt-0.5 shrink-0 text-primary" size={20} aria-hidden />}
            <p className={s.status === "error" ? "text-danger" : "text-muted"} role={s.status === "error" ? "alert" : undefined}>
              {s.status === "error" ? s.message : "Lokasi aktual dibutuhkan untuk mencatat kunjungan. Koordinat tidak diganti dengan perkiraan dari IP."}
            </p>
          </div>
          <Button variant={s.status === "error" ? "tonal" : "filled"} size="sm" onClick={capture} className="shrink-0">
            <MapPin size={15} /> {s.status === "error" ? "Coba lagi" : "Ambil lokasi"}
          </Button>
        </div>
      )}
      {error && s.status !== "error" ? <p role="alert" className="mt-2 text-xs font-medium text-danger">{error}</p> : null}
    </div>
  );
}
