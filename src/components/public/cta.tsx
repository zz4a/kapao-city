import { buttonStyles } from "@/components/ui/button";
import { Press } from "@/components/motion/press";

export function GuestbookCta({ ctaText }: { ctaText: string }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-40">
      <div className="max-w-4xl">
        <h2 data-split className="text-[clamp(2.4rem,7vw,6rem)] font-extrabold">
          Sudah sampai di Kapao City? Tinggalkan jejakmu.
        </h2>
        <p data-reveal className="mt-8 max-w-lg text-lg text-muted">
          Tidak perlu membuat akun. Siapkan nama, izinkan lokasi, dan ambil satu foto. Prosesnya kurang dari dua menit.
        </p>
        <div data-reveal className="mt-10">
          <Press>
            <a href="#buku-tamu" className={buttonStyles({ variant: "filled", size: "lg" })}>
              {ctaText}
            </a>
          </Press>
        </div>
      </div>
    </section>
  );
}
