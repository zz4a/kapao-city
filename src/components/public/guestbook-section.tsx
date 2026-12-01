import { GuestbookForm } from "@/components/guestbook/guestbook-form";
import { CloudImage } from "@/components/ui/cloud-image";
import type { LandingData } from "@/services/public.service";

export function GuestbookSection({ data }: { data: LandingData }) {
  const bg = data.images[0];
  const unavailable = !data.ok || data.purposes.length === 0 || data.referrals.length === 0;
  return (
    <section id="buku-tamu" className="relative isolate overflow-hidden py-20 sm:py-28">
      <div className="absolute inset-0 -z-10" aria-hidden>
        {bg ? (
          <div className="h-full w-full scale-110 opacity-40 blur-2xl">
            <CloudImage src={bg.url} alt="" sizes="50vw" maxWidth={800} />
          </div>
        ) : null}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,var(--bg),transparent_30%,transparent_70%,var(--bg))]" />
        <div className="absolute inset-0 bg-container/40" />
      </div>
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div data-reveal className="glass glass-strong rounded-[32px] p-6 sm:p-10">
          <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Buku tamu</h2>
          <p className="mb-10 mt-3 max-w-md text-muted">Semua kolom wajib diisi. Data hanya dilihat oleh pengelola Kapao City.</p>
          <GuestbookForm purposes={data.purposes} referrals={data.referrals} unavailable={unavailable} />
        </div>
      </div>
    </section>
  );
}
