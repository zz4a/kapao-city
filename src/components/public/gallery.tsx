"use client";

import { useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, ImageOff, X } from "lucide-react";
import { CloudImage } from "@/components/ui/cloud-image";
import { cn } from "@/lib/utils";
import type { PublicImage } from "./hero";

const EDITORIAL = [
  "md:col-span-7 aspect-[4/3]",
  "md:col-span-5 aspect-[4/5] md:mt-20",
  "md:col-span-4 aspect-[3/4]",
  "md:col-span-4 aspect-square md:mt-12",
  "md:col-span-4 aspect-[3/4] md:mt-28",
  "md:col-span-12 aspect-[21/9]",
];

export function Gallery({ images, layout }: { images: PublicImage[]; layout: "editorial" | "grid" }) {
  const [open, setOpen] = useState<number | null>(null);
  const editorial = layout === "editorial";

  return (
    <section id="galeri" className="bg-elevated/60 py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <h2 data-split className="max-w-3xl text-[clamp(2.2rem,5.5vw,4.5rem)] font-extrabold">
          Galeri Kapao City
        </h2>

        {images.length === 0 ? (
          <div className="mt-12 flex items-center gap-4 rounded-[28px] border border-dashed border-outline p-8 text-muted">
            <ImageOff className="shrink-0" aria-hidden />
            <p>Foto Kapao City akan tampil di sini setelah ditambahkan oleh pengelola.</p>
          </div>
        ) : (
          <ul className={cn("mt-14 grid gap-5", editorial ? "grid-cols-1 md:grid-cols-12 md:gap-x-8 md:gap-y-10" : "grid-cols-2 md:grid-cols-3")}>
            {images.map((img, idx) => (
              <li key={img.id} data-reveal className={cn("min-w-0", editorial && EDITORIAL[idx % EDITORIAL.length].replace(/aspect-\S+/, ""))}>
                <motion.button
                  type="button"
                  layoutId={`g-${img.id}`}
                  onClick={() => setOpen(idx)}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                  aria-label={`Perbesar foto${img.title ? `: ${img.title}` : ""}`}
                  className={cn("block w-full overflow-hidden bg-surface", idx % 3 === 1 ? "rounded-[28px_8px_28px_8px]" : "rounded-[8px_28px_8px_28px]", editorial ? EDITORIAL[idx % EDITORIAL.length].match(/aspect-\S+/)?.[0] : "aspect-square")}
                >
                  <CloudImage src={img.url} alt={img.title ?? img.caption ?? "Foto Kapao City"} sizes="(min-width: 768px) 45vw, 100vw" focalX={img.focalX} focalY={img.focalY} />
                </motion.button>
                {(img.title || img.caption) && (
                  <p className="mt-3 text-sm text-muted">
                    {img.title ? <strong className="text-fg">{img.title}. </strong> : null}
                    {img.caption}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Lightbox images={images} index={open} onIndex={setOpen} />
    </section>
  );
}

function Lightbox({ images, index, onIndex }: { images: PublicImage[]; index: number | null; onIndex: (i: number | null) => void }) {
  const img = index === null ? null : images[index];
  const go = (d: number) => index !== null && onIndex((index + d + images.length) % images.length);

  return (
    <Dialog.Root open={index !== null} onOpenChange={(o) => !o && onIndex(null)}>
      <AnimatePresence>
        {img && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-[80] bg-[rgb(var(--scrim)/0.88)] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content
              className="fixed inset-0 z-[90] grid place-items-center p-4 outline-none sm:p-10"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") go(1);
                if (e.key === "ArrowLeft") go(-1);
              }}
              onClick={(e) => e.target === e.currentTarget && onIndex(null)}
            >
              <Dialog.Title className="sr-only">{img.title ?? "Foto Kapao City"}</Dialog.Title>
              <Dialog.Description className="sr-only">{img.caption ?? "Pratinjau foto galeri"}</Dialog.Description>
              <motion.figure layoutId={`g-${img.id}`} className="relative max-h-full max-w-5xl overflow-hidden rounded-[24px] bg-black">
                <CloudImage src={img.url} alt={img.title ?? img.caption ?? "Foto Kapao City"} sizes="90vw" className="max-h-[82dvh] w-auto object-contain" />
                {(img.title || img.caption) && (
                  <figcaption className="glass absolute inset-x-3 bottom-3 rounded-2xl px-4 py-3 text-sm text-[#f6f7ee]">
                    {img.title ? <strong>{img.title}. </strong> : null}
                    {img.caption}
                  </figcaption>
                )}
              </motion.figure>
              <Dialog.Close aria-label="Tutup" className="glass state-layer absolute right-4 top-4 grid size-12 place-items-center rounded-full text-[#f6f7ee]">
                <X size={20} />
              </Dialog.Close>
              {images.length > 1 && (
                <>
                  <button type="button" onClick={() => go(-1)} aria-label="Foto sebelumnya" className="glass state-layer absolute left-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full text-[#f6f7ee]">
                    <ChevronLeft />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Foto berikutnya" className="glass state-layer absolute right-3 top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full text-[#f6f7ee]">
                    <ChevronRight />
                  </button>
                </>
              )}
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
