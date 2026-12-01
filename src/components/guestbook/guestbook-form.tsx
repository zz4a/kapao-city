"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, WifiOff } from "lucide-react";
import { submitGuestbook } from "@/actions/guestbook";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import { LocationField, type Geo } from "./location-field";
import { PhotoField } from "./photo-field";

type Option = { id: string; name: string; requiresDetail: boolean };
type Errors = Partial<Record<"name" | "origin" | "location" | "photo" | "visitPurposeId" | "referralSourceId" | "otherPurpose" | "otherReferral" | "consent", string>>;

const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}-kapao`);

export function GuestbookForm({ purposes, referrals, unavailable }: { purposes: Option[]; referrals: Option[]; unavailable?: boolean }) {
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [purposeId, setPurposeId] = useState("");
  const [referralId, setReferralId] = useState("");
  const [otherPurpose, setOtherPurpose] = useState("");
  const [otherReferral, setOtherReferral] = useState("");
  const [consent, setConsent] = useState(false);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [review, setReview] = useState(false);
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);
  const key = useRef(newKey());
  const lock = useRef(false);
  const honey = useRef<HTMLInputElement>(null);
  const root = useRef<HTMLFormElement>(null);

  const purpose = purposes.find((p) => p.id === purposeId);
  const referral = referrals.find((p) => p.id === referralId);

  function validate(): Errors {
    const e: Errors = {};
    if (!name.trim()) e.name = "Nama wajib diisi.";
    if (!origin.trim()) e.origin = "Asal wajib diisi.";
    if (!geo) e.location = "Lokasi belum diambil. Tekan Ambil lokasi.";
    if (!photo) e.photo = "Foto wajib diambil atau diunggah.";
    if (!purposeId) e.visitPurposeId = "Pilih alasan kunjungan.";
    else if (purpose?.requiresDetail && !otherPurpose.trim()) e.otherPurpose = "Jelaskan alasan kunjungan Anda.";
    if (!referralId) e.referralSourceId = "Pilih sumber informasi.";
    else if (referral?.requiresDetail && !otherReferral.trim()) e.otherReferral = "Jelaskan sumber informasi Anda.";
    if (!consent) e.consent = "Persetujuan wajib diberikan sebelum mengirim.";
    return e;
  }

  function openReview(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setServerError(null);
    if (Object.keys(e).length) {
      requestAnimationFrame(() => root.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid='true']")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setPreviewUrl(photo ? URL.createObjectURL(photo) : null);
    setReview(true);
  }

  async function send() {
    if (lock.current || !geo || !photo) return;
    if (!navigator.onLine) return setServerError("Perangkat sedang offline. Sambungkan internet lalu coba lagi.");
    lock.current = true;
    setSending(true);
    setServerError(null);
    try {
      const fd = new FormData();
      fd.set("name", name);
      fd.set("origin", origin);
      fd.set("visitPurposeId", purposeId);
      fd.set("referralSourceId", referralId);
      if (purpose?.requiresDetail) fd.set("otherPurpose", otherPurpose);
      if (referral?.requiresDetail) fd.set("otherReferral", otherReferral);
      fd.set("latitude", String(geo.latitude));
      fd.set("longitude", String(geo.longitude));
      fd.set("accuracy", String(geo.accuracy));
      fd.set("capturedAt", geo.capturedAt);
      fd.set("consent", "true");
      fd.set("submissionKey", key.current);
      fd.set("website", honey.current?.value ?? "");
      fd.set("photo", photo);
      const r = await submitGuestbook(fd);
      if (r.success) {
        setReview(false);
        setDone(name.trim().split(/\s+/)[0]);
      } else {
        const f = r.error.fields ?? {};
        const mapped: Errors = {};
        for (const [k, v] of Object.entries(f)) mapped[(["latitude", "longitude", "capturedAt", "location"].includes(k) ? "location" : k) as keyof Errors] = v;
        if (Object.keys(mapped).length) {
          setErrors(mapped);
          setReview(false);
        }
        setServerError(r.error.message);
      }
    } catch {
      setServerError("Koneksi terputus saat mengirim. Periksa internet Anda lalu coba lagi. Data tidak akan tercatat dua kali.");
    } finally {
      lock.current = false;
      setSending(false);
    }
  }

  function reset() {
    setName(""); setOrigin(""); setPurposeId(""); setReferralId(""); setOtherPurpose(""); setOtherReferral("");
    setConsent(false); setGeo(null); setPhoto(null); setErrors({}); setServerError(null); setDone(null);
    setPreviewUrl(null); key.current = newKey(); setResetNonce((n) => n + 1);
  }

  if (unavailable)
    return (
      <p role="alert" className="flex items-center gap-3 rounded-2xl bg-danger-container p-5 text-sm text-danger">
        <WifiOff size={20} aria-hidden /> Formulir belum dapat dipakai saat ini. Silakan coba lagi beberapa saat lagi.
      </p>
    );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {done !== null ? (
        <motion.div key="done" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="py-10 text-center" role="status">
          <motion.svg viewBox="0 0 52 52" className="mx-auto size-20 text-primary" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.circle cx="26" cy="26" r="23" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7 }} />
            <motion.path d="M15 27l8 8 14-16" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.5 }} />
          </motion.svg>
          <h3 className="mt-6 text-3xl font-extrabold">Kunjungan berhasil dicatat</h3>
          <p className="mx-auto mt-3 max-w-sm text-muted">Terima kasih{done ? `, ${done}` : ""}. Kehadiranmu sudah tersimpan di buku tamu Kapao City.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#top" className="state-layer inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-on-primary">Kembali ke beranda</a>
            <Button variant="tonal" onClick={reset}>Isi untuk tamu lain</Button>
          </div>
        </motion.div>
      ) : (
        <motion.form key={`form-${resetNonce}`} ref={root} onSubmit={openReview} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-10">
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>Website<input ref={honey} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>

          <Group title="Tentang kamu">
            <div className="grid gap-5 sm:grid-cols-2">
              <Row id="name" label="Nama lengkap" error={errors.name}>
                <input id="name" className="field" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} placeholder="Nama sesuai identitas" />
              </Row>
              <Row id="origin" label="Asal" error={errors.origin} hint="Kota, daerah, atau instansi">
                <input id="origin" className="field" maxLength={120} value={origin} onChange={(e) => setOrigin(e.target.value)} aria-invalid={!!errors.origin} placeholder="Contoh: Pekanbaru" />
              </Row>
            </div>
          </Group>

          <Group title="Lokasi saat ini">
            <div data-invalid={!!errors.location}><LocationField onChange={(g) => { setGeo(g); if (g) setErrors((e) => ({ ...e, location: undefined })); }} error={errors.location} /></div>
          </Group>

          <Group title="Foto kunjungan">
            <div data-invalid={!!errors.photo}><PhotoField file={photo} onChange={(f) => { setPhoto(f); if (f) setErrors((e) => ({ ...e, photo: undefined })); }} error={errors.photo} /></div>
          </Group>

          <Group title="Tentang kunjunganmu">
            <div className="grid gap-5 sm:grid-cols-2">
              <Row id="purpose" label="Alasan kunjungan" error={errors.visitPurposeId}>
                <select id="purpose" className="field" value={purposeId} onChange={(e) => setPurposeId(e.target.value)} aria-invalid={!!errors.visitPurposeId}>
                  <option value="">Pilih alasan</option>
                  {purposes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Row>
              <Row id="referral" label="Tahu Kapao City dari mana?" error={errors.referralSourceId}>
                <select id="referral" className="field" value={referralId} onChange={(e) => setReferralId(e.target.value)} aria-invalid={!!errors.referralSourceId}>
                  <option value="">Pilih sumber</option>
                  {referrals.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </Row>
              <AnimatePresence initial={false}>
                {purpose?.requiresDetail && (
                  <Expand key="op"><Row id="otherPurpose" label="Jelaskan alasan kunjungan" error={errors.otherPurpose}>
                    <input id="otherPurpose" className="field" maxLength={160} value={otherPurpose} onChange={(e) => setOtherPurpose(e.target.value)} aria-invalid={!!errors.otherPurpose} />
                  </Row></Expand>
                )}
                {referral?.requiresDetail && (
                  <Expand key="or" className="sm:col-start-2"><Row id="otherReferral" label="Jelaskan sumber informasi" error={errors.otherReferral}>
                    <input id="otherReferral" className="field" maxLength={160} value={otherReferral} onChange={(e) => setOtherReferral(e.target.value)} aria-invalid={!!errors.otherReferral} />
                  </Row></Expand>
                )}
              </AnimatePresence>
            </div>
          </Group>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} aria-invalid={!!errors.consent} className="mt-1 size-5 shrink-0 accent-[var(--primary)]" />
              <span>Saya setuju nama, asal, foto, dan lokasi saya disimpan untuk dokumentasi internal Kapao City dan hanya dapat dilihat oleh pengelola.</span>
            </label>
            {errors.consent ? <p role="alert" className="mt-2 text-xs font-medium text-danger">{errors.consent}</p> : null}
          </div>

          {serverError && !review ? <p role="alert" className="rounded-2xl bg-danger-container p-4 text-sm font-medium text-danger">{serverError}</p> : null}

          <Button type="submit" size="lg" className="w-full sm:w-auto">Periksa data</Button>
        </motion.form>
      )}

      <Modal open={review} onOpenChange={(o) => !sending && setReview(o)} title="Periksa data kunjungan" description="Pastikan semuanya benar sebelum dikirim. Data tidak dapat diubah oleh tamu setelah terkirim.">
        <dl className="space-y-3 text-sm">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Foto yang akan dikirim" className="mb-4 aspect-[4/3] w-full rounded-2xl object-cover" />
          )}
          <Item k="Nama" v={name} />
          <Item k="Asal" v={origin} />
          <Item k="Lokasi" v={geo ? `${geo.latitude.toFixed(5)}, ${geo.longitude.toFixed(5)} (±${geo.accuracy} m)` : "—"} />
          <Item k="Alasan" v={purpose?.requiresDetail ? `${purpose.name}: ${otherPurpose}` : (purpose?.name ?? "—")} />
          <Item k="Sumber informasi" v={referral?.requiresDetail ? `${referral.name}: ${otherReferral}` : (referral?.name ?? "—")} />
        </dl>
        {serverError ? <p role="alert" className="mt-4 rounded-xl bg-danger-container p-3 text-sm font-medium text-danger">{serverError}</p> : null}
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setReview(false)} disabled={sending}>Ubah data</Button>
          <Button onClick={send} disabled={sending} aria-busy={sending}>
            {sending && <Loader2 className="animate-spin" size={16} />}
            {sending ? "Mengirim…" : "Kirim kunjungan"}
          </Button>
        </div>
      </Modal>
    </AnimatePresence>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-4 font-display text-lg font-bold">{title}</legend>
      {children}
    </fieldset>
  );
}

function Row({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      {children}
      {error ? <p role="alert" className="text-xs font-medium text-danger">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

function Expand({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.25 }} className={cn("overflow-hidden", className)}>
      <div className="pt-0.5">{children}</div>
    </motion.div>
  );
}

function Item({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-6 border-b border-outline/70 pb-2">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-medium">{v}</dd>
    </div>
  );
}
