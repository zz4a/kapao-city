"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Camera, ImagePlus, Loader2, RefreshCw, SwitchCamera, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCEPTED, compressImage, validateImage } from "@/lib/image";

type Props = { file: File | null; onChange: (f: File | null) => void; error?: string };

export function PhotoField({ file, onChange, error }: Props) {
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [local, setLocal] = useState<string | null>(null);
  const [camera, setCamera] = useState<"off" | "starting" | "on">("off");
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [multi, setMulti] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const native = useRef<HTMLInputElement>(null);

  // Pratinjau mengikuti file dari induk (termasuk saat form di-reset).
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function stop() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera("off");
  }
  useEffect(() => stop, []);

  async function accept(f: File) {
    setLocal(null);
    const bad = validateImage(f);
    if (bad) return setLocal(bad);
    setBusy(true);
    try {
      onChange(await compressImage(f));
    } catch {
      setLocal("Foto tidak dapat diproses. Coba foto lain.");
    } finally {
      setBusy(false);
    }
  }

  async function start(mode: "user" | "environment") {
    setLocal(null);
    if (!navigator.mediaDevices?.getUserMedia) return native.current?.click();
    stream.current?.getTracks().forEach((t) => t.stop());
    setCamera("starting");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: mode }, width: { ideal: 1920 } }, audio: false });
      stream.current = s;
      setFacing(mode);
      setCamera("on");
      requestAnimationFrame(() => {
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
        }
      });
      navigator.mediaDevices.enumerateDevices().then((d) => setMulti(d.filter((x) => x.kind === "videoinput").length > 1)).catch(() => {});
    } catch (e) {
      setCamera("off");
      const name = (e as DOMException).name;
      setLocal(
        name === "NotAllowedError"
          ? "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pilih foto dari galeri."
          : name === "NotFoundError"
            ? "Kamera tidak ditemukan di perangkat ini. Pilih foto dari galeri."
            : "Kamera tidak dapat dibuka. Pilih foto dari galeri.",
      );
    }
  }

  function snap() {
    const v = video.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext("2d")?.drawImage(v, 0, 0);
    c.toBlob((b) => {
      stop();
      if (b) void accept(new File([b], "kamera.jpg", { type: "image/jpeg" }));
    }, "image/jpeg", 0.92);
  }

  const shown = local ?? error;

  return (
    <div>
      <input ref={picker} type="file" accept={ACCEPTED.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; if (f) void accept(f); e.target.value = ""; }} />
      <input ref={native} type="file" accept="image/*" capture="user" className="sr-only" tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; if (f) void accept(f); e.target.value = ""; }} />

      <AnimatePresence mode="wait" initial={false}>
        {camera !== "off" ? (
          <motion.div key="cam" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative overflow-hidden rounded-3xl bg-black">
            <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" style={{ transform: facing === "user" ? "scaleX(-1)" : undefined }} />
            {camera === "starting" && <div className="absolute inset-0 grid place-items-center text-white"><Loader2 className="animate-spin" /></div>}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 p-3">
              <Button variant="glass" size="icon" onClick={stop} aria-label="Tutup kamera"><X size={18} /></Button>
              <button type="button" onClick={snap} disabled={camera !== "on"} aria-label="Ambil foto" className="grid size-16 place-items-center rounded-full border-4 border-white/90 disabled:opacity-40">
                <span className="block size-11 rounded-full bg-white" />
              </button>
              {multi ? (
                <Button variant="glass" size="icon" onClick={() => start(facing === "user" ? "environment" : "user")} aria-label="Ganti kamera depan/belakang"><SwitchCamera size={18} /></Button>
              ) : <span className="size-11" />}
            </div>
          </motion.div>
        ) : preview ? (
          <motion.div key="prev" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="relative overflow-hidden rounded-3xl bg-elevated">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview} alt="Pratinjau foto kunjungan" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex justify-end gap-2 bg-gradient-to-t from-black/60 p-3">
              <Button variant="glass" size="sm" onClick={() => start(facing)}><RefreshCw size={14} /> Foto ulang</Button>
              <Button variant="glass" size="sm" onClick={() => picker.current?.click()}><ImagePlus size={14} /> Ganti dari galeri</Button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid place-items-center rounded-3xl border border-dashed border-outline bg-bg/60 px-4 py-10 text-center">
            {busy ? (
              <p className="flex items-center gap-2 text-sm font-medium"><Loader2 className="animate-spin text-primary" size={18} /> Memproses foto…</p>
            ) : (
              <>
                <p className="mb-4 max-w-xs text-sm text-muted">Foto dipakai untuk dokumentasi internal dan tidak ditampilkan kepada pengunjung lain.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button variant="filled" size="sm" onClick={() => start("user")}><Camera size={16} /> Ambil foto</Button>
                  <Button variant="tonal" size="sm" onClick={() => picker.current?.click()}><ImagePlus size={16} /> Pilih dari galeri</Button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {shown ? <p role="alert" className="mt-2 text-xs font-medium text-danger">{shown}</p> : null}
    </div>
  );
}
