"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown } from "lucide-react";
import { CloudImage } from "@/components/ui/cloud-image";
import { buttonStyles } from "@/components/ui/button";
import { Press } from "@/components/motion/press";
import { cn } from "@/lib/utils";

export type PublicImage = { id: string; url: string; title: string | null; caption: string | null; focalX: number; focalY: number; isHero: boolean };

type Props = { images: PublicImage[]; heading: string; sub: string; ctaText: string };

export function Hero({ images, heading, sub, ctaText }: Props) {
  const slides: PublicImage[] = images.length
    ? images
    : [{ id: "fallback", url: "/fallback.svg", title: null, caption: null, focalX: 50, focalY: 50, isHero: true }];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = slides[Math.min(i, slides.length - 1)];

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length, paused]);

  return (
    <section
      id="top"
      className="relative isolate flex min-h-svh items-end overflow-hidden bg-[#1c2d21] on-photo"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div data-hero-media className="absolute inset-x-0 -top-[7%] -z-10 h-[114%]">
        <AnimatePresence initial={false}>
          <motion.div
            key={current.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.3, ease: "easeInOut" }}
          >
            <motion.div
              className="h-full w-full"
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 8, ease: "linear" }}
            >
              <CloudImage src={current.url} alt={current.title ?? current.caption ?? ""} priority={i === 0} sizes="100vw" focalX={current.focalX} focalY={current.focalY} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(var(--scrim)/0.82)_0%,rgb(var(--scrim)/0.35)_42%,rgb(var(--scrim)/0.1)_100%)]" aria-hidden />

      <div className="mx-auto w-full max-w-7xl px-5 pb-12 pt-36 sm:px-8 sm:pb-16 lg:pb-20">
        <h1 data-split data-split-hero className="max-w-5xl text-[clamp(2.7rem,8.5vw,7.25rem)] font-extrabold">
          {heading}
        </h1>
        <p data-reveal className="mt-6 max-w-xl text-base text-[#e7ebdc] sm:text-lg">
          {sub}
        </p>
        <div data-reveal className="mt-8 flex flex-wrap items-center gap-3">
          <Press>
            <a href="#buku-tamu" className={buttonStyles({ variant: "filled", size: "lg" })}>
              {ctaText}
            </a>
          </Press>
          <Press>
            <a href="#galeri" className={buttonStyles({ variant: "glass", size: "lg" })}>
              Lihat galeri
              <ArrowDown size={18} aria-hidden />
            </a>
          </Press>
        </div>
      </div>

      {(slides.length > 1 || current.title || current.caption) && (
        <div className="absolute bottom-6 right-5 flex max-w-[16rem] flex-col items-end gap-3 sm:bottom-10 sm:right-8">
          {(current.title || current.caption) && (
            <p className="glass rounded-2xl px-4 py-2.5 text-right text-xs leading-snug text-[#f6f7ee]">
              {current.title ? <strong className="block text-sm">{current.title}</strong> : null}
              {current.caption}
            </p>
          )}
          {slides.length > 1 && (
            <div className="flex items-center gap-1" role="group" aria-label="Pilih foto sampul">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setI(idx)}
                  aria-label={`Foto ${idx + 1} dari ${slides.length}`}
                  aria-current={idx === i}
                  className="grid h-6 min-w-6 place-items-center"
                >
                  <span className={cn("block h-1.5 rounded-full bg-white/90 transition-all duration-500", idx === i ? "w-8" : "w-2 opacity-50")} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
