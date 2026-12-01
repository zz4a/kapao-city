"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  FileImage,
  Loader2,
  LocateFixed,
  MapPin,
  RefreshCw,
  ShieldCheck,
  SwitchCamera,
  AlertTriangle,
  UserCheck,
  ArrowUp,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { VisitPurpose, ReferralSource } from "@/db/schema";
import {
  createGuestbookEntry,
  type GuestbookReceipt,
} from "@/actions/guestbook";
import { formatCoordinates, formatDateTimeID } from "@/lib/utils";

interface GuestbookFormProps {
  purposes: VisitPurpose[];
  referrals: ReferralSource[];
  maxPhotoMb: number;
}

interface CapturedLocation {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  capturedAt: string;
}

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export function GuestbookForm({
  purposes,
  referrals,
  maxPhotoMb,
}: GuestbookFormProps) {
  // Form fields
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [visitPurposeId, setVisitPurposeId] = useState("");
  const [otherPurpose, setOtherPurpose] = useState("");
  const [referralSourceId, setReferralSourceId] = useState("");
  const [otherReferral, setOtherReferral] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Geolocation state
  const [location, setLocation] = useState<CapturedLocation | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [locError, setLocError] = useState<string>("");

  // Photo & Camera state
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string>("");
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraLoading, setCameraLoading] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>("");
  const [receipt, setReceipt] = useState<GuestbookReceipt | null>(null);

  const selectedPurposeObj = purposes.find((p) => p.id === visitPurposeId);
  const isOtherPurpose = selectedPurposeObj?.name.toLowerCase().includes("lainnya") ?? false;

  const selectedReferralObj = referrals.find((r) => r.id === referralSourceId);
  const isOtherReferral = selectedReferralObj?.name.toLowerCase().includes("lainnya") ?? false;

  // Cleanup camera stream
  const stopCameraTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCameraTracks();
      if (photoPreviewUrl) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [stopCameraTracks, photoPreviewUrl]);

  // Start WebRTC camera
  const startCamera = useCallback(
    async (mode: "user" | "environment") => {
      setPhotoError("");
      setCameraLoading(true);
      stopCameraTracks();

      if (
        typeof navigator === "undefined" ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraLoading(false);
        setCameraOpen(false);
        setPhotoError(
          "Perangkat atau browser Anda tidak mendukung akses kamera langsung. Silakan unggah foto dari galeri perangkat."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setCameraOpen(true);
        setCameraLoading(false);

        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play().catch(() => {});
          }
        });
      } catch (err) {
        setCameraLoading(false);
        setCameraOpen(false);
        const domErr = err as DOMException;
        if (domErr?.name === "NotAllowedError" || domErr?.name === "PermissionDeniedError") {
          setPhotoError(
            "Izin kamera ditolak oleh browser. Aktifkan izin kamera pada pengaturan situs browser Anda atau gunakan tombol Unggah dari Galeri."
          );
        } else {
          setPhotoError(
            "Kamera tidak dapat diakses saat ini. Silakan gunakan tombol Unggah dari Galeri perangkat."
          );
        }
      }
    },
    [stopCameraTracks]
  );

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 960;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (facingMode === "user") {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setPhotoError("Gagal memproses tangkapan kamera. Silakan coba lagi.");
          return;
        }
        const file = new File([blob], `kapao-visitor-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });

        if (file.size > maxPhotoMb * 1024 * 1024) {
          setPhotoError(`Ukuran foto melebihi batas ${maxPhotoMb} MB.`);
          return;
        }

        if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
        setPhotoFile(file);
        setPhotoPreviewUrl(URL.createObjectURL(file));
        setPhotoError("");
        stopCameraTracks();
        setCameraOpen(false);
      },
      "image/jpeg",
      0.9
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setPhotoError("Format foto tidak didukung. Pilih file JPG, JPEG, PNG, atau WebP.");
      e.target.value = "";
      return;
    }

    if (file.size > maxPhotoMb * 1024 * 1024) {
      setPhotoError(`Ukuran foto terlalu besar (maksimal ${maxPhotoMb} MB).`);
      e.target.value = "";
      return;
    }

    stopCameraTracks();
    setCameraOpen(false);
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    setPhotoError("");
  };

  const clearPhoto = () => {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl(null);
    setPhotoError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Request Browser Geolocation (Strictly GPS/Browser API, never IP fallback)
  const requestLocation = () => {
    setLocError("");
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setLocStatus("error");
      setLocError(
        "Perangkat atau browser Anda tidak mendukung Geolocation API. Gunakan browser modern dengan fitur lokasi aktif."
      );
      return;
    }

    setLocStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Number.isFinite(pos.coords.accuracy)
            ? Math.round(pos.coords.accuracy)
            : null,
          capturedAt: new Date(pos.timestamp || Date.now()).toISOString(),
        });
        setLocStatus("success");
        setLocError("");
      },
      (err) => {
        setLocStatus("error");
        setLocation(null);
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setLocError(
              "Izin akses lokasi ditolak. Buka ikon gembok/pengaturan di bilah alamat browser Anda, ubah izin Lokasi menjadi 'Izinkan', lalu tekan Coba Lagi."
            );
            break;
          case err.POSITION_UNAVAILABLE:
            setLocError(
              "Sinyal GPS atau layanan lokasi perangkat tidak tersedia. Pastikan GPS perangkat aktif dan Anda berada di area dengan sinyal memadai."
            );
            break;
          case err.TIMEOUT:
            setLocError(
              "Waktu pencarian koordinat lokasi habis. Pastikan GPS aktif lalu tekan Coba Lagi."
            );
            break;
          default:
            setLocError(
              "Gagal memperoleh koordinat lokasi aktual. Aktifkan layanan lokasi perangkat Anda dan coba kembali."
            );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const resetForm = () => {
    setName("");
    setOrigin("");
    setVisitPurposeId("");
    setOtherPurpose("");
    setReferralSourceId("");
    setOtherReferral("");
    setConsentAccepted(false);
    setLocation(null);
    setLocStatus("idle");
    setLocError("");
    clearPhoto();
    setFormError("");
    setReceipt(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError("");

    if (!name.trim() || !origin.trim()) {
      setFormError("Nama lengkap dan asal kota/instansi wajib diisi.");
      return;
    }
    if (!location) {
      setFormError("Lokasi aktual wajib diambil sebelum mengirim buku tamu.");
      return;
    }
    if (!photoFile) {
      setFormError("Foto dokumentasi pengunjung wajib dilampirkan.");
      return;
    }
    if (!visitPurposeId || !referralSourceId) {
      setFormError("Pilih alasan kunjungan dan sumber informasi terlebih dahulu.");
      return;
    }
    if (isOtherPurpose && otherPurpose.trim().length < 2) {
      setFormError("Tuliskan detail alasan kunjungan Anda pada kolom tambahan.");
      return;
    }
    if (isOtherReferral && otherReferral.trim().length < 2) {
      setFormError("Tuliskan detail sumber informasi Anda pada kolom tambahan.");
      return;
    }
    if (!consentAccepted) {
      setFormError("Harap centang persetujuan penggunaan data untuk dokumentasi internal.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("origin", origin.trim());
      fd.append("latitude", String(location.latitude));
      fd.append("longitude", String(location.longitude));
      if (location.accuracy !== null) {
        fd.append("locationAccuracy", String(location.accuracy));
      }
      fd.append("locationCapturedAt", location.capturedAt);
      fd.append("visitPurposeId", visitPurposeId);
      if (isOtherPurpose) fd.append("otherPurpose", otherPurpose.trim());
      fd.append("referralSourceId", referralSourceId);
      if (isOtherReferral) fd.append("otherReferral", otherReferral.trim());
      fd.append("consentAccepted", "true");
      fd.append("photo", photoFile);

      const res = await createGuestbookEntry(fd);
      if (!res.success) {
        setFormError(res.error.message);
        return;
      }

      setReceipt(res.data);
      stopCameraTracks();
    } catch {
      setFormError("Koneksi terputus saat mengirim formulir. Periksa internet Anda dan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="guestbook" className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="liquid-glass-strong overflow-hidden rounded-[2rem] p-6 sm:p-10">
        <AnimatePresence mode="wait">
          {receipt ? (
            <motion.div
              key="success-state"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="py-6 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary-container)] text-[var(--primary)]">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <h3 className="font-display mt-5 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                Kunjungan Berhasil Dicatat
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                Terima kasih, <strong className="text-[var(--text-primary)]">{receipt.name}</strong>. Kehadiran Anda dari{" "}
                <strong className="text-[var(--text-primary)]">{receipt.origin}</strong> telah tersimpan aman dalam arsip internal Kapao City.
              </p>

              <div className="m3-surface-elevated mx-auto mt-6 max-w-md rounded-2xl p-4 text-left text-xs">
                <div className="flex justify-between py-1.5 border-b border-[var(--outline-subtle)]">
                  <span className="text-[var(--text-secondary)]">Kode Referensi</span>
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {receipt.visitorId.slice(0, 8).toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-[var(--text-secondary)]">Waktu Tercatat</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {formatDateTimeID(receipt.visitedAt)}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#top"
                  onClick={resetForm}
                  className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
                >
                  <ArrowUp className="h-4 w-4" />
                  Kembali ke Beranda
                </a>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-[var(--outline)] px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--surface-elevated)]"
                >
                  Catat Pengunjung Lainnya
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.form
              key="guestbook-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-8"
            >
              <div className="border-b border-[var(--outline-subtle)] pb-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--primary-container)] px-3 py-1 text-xs font-semibold text-[var(--on-primary-container)]">
                  <UserCheck className="h-3.5 w-3.5" />
                  Tanpa Akun • Cepat & Privat
                </span>
                <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                  Formulir Buku Tamu Digital
                </h2>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  Lengkapi seluruh kolom berikut untuk mendokumentasikan kunjungan Anda di Kapao City.
                </p>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger-container)]/60 p-4 text-sm text-[var(--text-primary)]"
                >
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" />
                  <span>{formError}</span>
                </div>
              )}

              {/* 1. Identitas Dasar */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="guest-name"
                    className="mb-2 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Nama Lengkap <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    id="guest-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Nadira Putri"
                    className="m3-input w-full px-4 py-3 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="guest-origin"
                    className="mb-2 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Asal (Kota / Daerah / Instansi){" "}
                    <span className="text-[var(--danger)]">*</span>
                  </label>
                  <input
                    id="guest-origin"
                    type="text"
                    required
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    placeholder="Contoh: Pekanbaru / Universitas Riau"
                    className="m3-input w-full px-4 py-3 text-sm"
                  />
                </div>
              </div>

              {/* 2. Geolocation Aktual */}
              <div className="m3-surface-elevated rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                      <MapPin className="h-4 w-4 text-[var(--primary)]" />
                      Lokasi Kunjungan Aktual <span className="text-[var(--danger)]">*</span>
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                      Koordinat GPS diambil langsung dari perangkat Anda sebagai verifikasi kehadiran di lokasi.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={requestLocation}
                    disabled={locStatus === "loading"}
                    className="m3-primary-btn inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
                  >
                    {locStatus === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Mendeteksi GPS...</span>
                      </>
                    ) : location ? (
                      <>
                        <RefreshCw className="h-4 w-4" />
                        <span>Perbarui Lokasi</span>
                      </>
                    ) : (
                      <>
                        <LocateFixed className="h-4 w-4" />
                        <span>Ambil Lokasi Terkini</span>
                      </>
                    )}
                  </button>
                </div>

                {locStatus === "success" && location && (
                  <div className="mt-4 rounded-xl border border-[var(--primary)]/35 bg-[var(--primary-container)]/50 p-3.5 text-xs text-[var(--text-primary)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--primary)]">
                        ✓ Koordinat Lokasi Berhasil Diperoleh
                      </span>
                      {location.accuracy !== null && (
                        <span className="rounded-full bg-[var(--surface)] px-2.5 py-0.5 font-medium text-[var(--text-secondary)]">
                          Akurasi ±{location.accuracy} m
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 font-mono text-xs">
                      {formatCoordinates(location.latitude, location.longitude)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                      Diambil pada: {formatDateTimeID(location.capturedAt)}
                    </p>
                  </div>
                )}

                {locStatus === "error" && locError && (
                  <div
                    role="alert"
                    className="mt-4 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-container)]/60 p-3.5 text-xs leading-relaxed text-[var(--text-primary)]"
                  >
                    <p className="font-semibold text-[var(--danger)]">
                      Lokasi Tidak Dapat Diperoleh
                    </p>
                    <p className="mt-1">{locError}</p>
                  </div>
                )}
              </div>

              {/* 3. Foto Dokumentasi Pengunjung */}
              <div className="m3-surface-elevated rounded-2xl p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-display flex items-center gap-2 text-base font-semibold text-[var(--text-primary)]">
                      <Camera className="h-4 w-4 text-[var(--primary)]" />
                      Foto Dokumentasi Pengunjung{" "}
                      <span className="text-[var(--danger)]">*</span>
                    </h3>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Ambil swafoto langsung atau unggah dari perangkat (JPG, PNG, WebP • Maks.{" "}
                      {maxPhotoMb} MB). Foto tidak ditampilkan ke publik.
                    </p>
                  </div>

                  {!photoPreviewUrl && !cameraOpen && (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => startCamera(facingMode)}
                        disabled={cameraLoading}
                        className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold"
                      >
                        {cameraLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-4 w-4" />
                        )}
                        <span>Buka Kamera</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--outline)] bg-[var(--surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--primary-container)]/40"
                      >
                        <FileImage className="h-4 w-4" />
                        <span>Unggah File</span>
                      </button>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* Live Camera Viewfinder */}
                {cameraOpen && (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--outline)] bg-black">
                    <div className="relative aspect-[4/3] w-full max-h-[380px] overflow-hidden">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`h-full w-full object-cover ${
                          facingMode === "user" ? "-scale-x-100" : ""
                        }`}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#141D17] p-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          const nextMode = facingMode === "user" ? "environment" : "user";
                          setFacingMode(nextMode);
                          startCamera(nextMode);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10"
                      >
                        <SwitchCamera className="h-4 w-4" />
                        <span>Ganti Kamera</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            stopCameraTracks();
                            setCameraOpen(false);
                          }}
                          className="rounded-full px-3.5 py-2 text-xs font-medium text-white/75 hover:text-white"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={captureFromCamera}
                          className="inline-flex items-center gap-2 rounded-full bg-[#A6C98A] px-5 py-2 text-xs font-semibold text-[#12210C]"
                        >
                          <Camera className="h-4 w-4" />
                          <span>Ambil Foto</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Photo Preview */}
                {photoPreviewUrl && photoFile && (
                  <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="relative h-36 w-36 overflow-hidden rounded-2xl border border-[var(--outline)] bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photoPreviewUrl}
                        alt="Pratinjau foto pengunjung"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[var(--primary)]">
                        ✓ Foto siap dikirim ({(photoFile.size / (1024 * 1024)).toFixed(2)} MB)
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            clearPhoto();
                            startCamera(facingMode);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--primary-container)]/40"
                        >
                          <Camera className="h-3.5 w-3.5" />
                          <span>Foto Ulang</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--outline)] bg-[var(--surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--primary-container)]/40"
                        >
                          <FileImage className="h-3.5 w-3.5" />
                          <span>Ganti File</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {photoError && (
                  <p role="alert" className="mt-3 text-xs font-medium text-[var(--danger)]">
                    {photoError}
                  </p>
                )}
              </div>

              {/* 4. Alasan Kunjungan & Sumber Informasi */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="visit-purpose"
                    className="mb-2 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Alasan Kunjungan <span className="text-[var(--danger)]">*</span>
                  </label>
                  <select
                    id="visit-purpose"
                    required
                    value={visitPurposeId}
                    onChange={(e) => setVisitPurposeId(e.target.value)}
                    className="m3-input w-full px-4 py-3 text-sm"
                  >
                    <option value="">-- Pilih alasan kunjungan --</option>
                    {purposes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>

                  {isOtherPurpose && (
                    <input
                      type="text"
                      required
                      value={otherPurpose}
                      onChange={(e) => setOtherPurpose(e.target.value)}
                      placeholder="Tuliskan alasan kunjungan Anda..."
                      className="m3-input mt-2.5 w-full px-4 py-2.5 text-sm"
                    />
                  )}
                </div>

                <div>
                  <label
                    htmlFor="referral-source"
                    className="mb-2 block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Mengetahui Kapao City Dari{" "}
                    <span className="text-[var(--danger)]">*</span>
                  </label>
                  <select
                    id="referral-source"
                    required
                    value={referralSourceId}
                    onChange={(e) => setReferralSourceId(e.target.value)}
                    className="m3-input w-full px-4 py-3 text-sm"
                  >
                    <option value="">-- Pilih sumber informasi --</option>
                    {referrals.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>

                  {isOtherReferral && (
                    <input
                      type="text"
                      required
                      value={otherReferral}
                      onChange={(e) => setOtherReferral(e.target.value)}
                      placeholder="Tuliskan sumber informasi Anda..."
                      className="m3-input mt-2.5 w-full px-4 py-2.5 text-sm"
                    />
                  )}
                </div>
              </div>

              {/* 5. Ringkasan Data & Persetujuan Privasi */}
              <div className="rounded-2xl border border-[var(--outline)] bg-[var(--surface)]/80 p-5">
                <h3 className="font-display flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
                  Ringkasan & Persetujuan Privasi
                </h3>

                <dl className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-[var(--text-secondary)]">Nama / Asal</dt>
                    <dd className="font-medium text-[var(--text-primary)]">
                      {name.trim() || "—"} ({origin.trim() || "—"})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-secondary)]">Status Lokasi & Foto</dt>
                    <dd className="font-medium text-[var(--text-primary)]">
                      {location ? "GPS Terkunci" : "Belum diambil"} •{" "}
                      {photoFile ? "Foto Terlampir" : "Belum ada foto"}
                    </dd>
                  </div>
                </dl>

                <label className="mt-4 flex cursor-pointer items-start gap-3 border-t border-[var(--outline-subtle)] pt-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => setConsentAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[var(--primary)]"
                  />
                  <span>
                    Saya menyetujui pengumpulan data identitas, foto dokumentasi, dan koordinat lokasi kunjungan untuk keperluan pencatatan internal Kapao City sesuai kebijakan privasi yang berlaku.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <div className="flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="m3-primary-btn inline-flex w-full items-center justify-center gap-2.5 rounded-full px-8 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Menyimpan Kunjungan...</span>
                    </>
                  ) : (
                    <span>Kirim Catatan Kunjungan</span>
                  )}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
