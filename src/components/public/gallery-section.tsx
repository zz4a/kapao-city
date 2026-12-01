"use client";

import React, { useEffect, useState } from "react";
import { Expand, X, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { GalleryImage } from "@/db/schema";
import { SplitHeading } from "@/components/motion/split-heading";

interface GallerySectionProps {
  images: GalleryImage[];
}

export function GallerySection({ images }: GallerySectionProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        );
      }
      if (e.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, images.length]);

  const activeItem = selectedIndex !== null ? images[selectedIndex] : null;

  return (
    <section id="gallery" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[var(--primary)] uppercase">
            Arsip Visual & Lanskap
          </p>
          <SplitHeading
            as="h2"
            text="Galeri Fotografi Kapao City"
            className="font-display mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
          />
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
          Potret sudut ruang, vegetasi organik, dan atmosfer keteduhan yang membentuk identitas Kapao City.
        </p>
      </div>

      {/* Editorial Asymmetric Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
        {images.map((item, idx) => {
          const spanClass =
            idx % 4 === 0
              ? "lg:col-span-7"
              : idx % 4 === 1
                ? "lg:col-span-5"
                : idx % 4 === 2
                  ? "lg:col-span-5"
                  : "lg:col-span-7";

          const src = failedIds[item.id]
            ? "/images/fallback-kapao.svg"
            : item.imageUrl;

          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.25 }}
              className={`group relative overflow-hidden rounded-[1.75rem] border border-[var(--outline-subtle)] bg-[var(--surface-elevated)] text-left shadow-sm ${spanClass}`}
            >
              <div className="aspect-[16/11] w-full overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={item.title}
                  loading="lazy"
                  onError={() =>
                    setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                  }
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-85 transition-opacity group-hover:opacity-95" />

              <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-md transition-transform group-hover:scale-110">
                <Expand className="h-4 w-4" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <h3 className="font-display text-lg font-semibold text-[#F1F2E9]">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#D6DDD0]">
                    {item.caption}
                  </p>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeItem && selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={activeItem.title}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#141D17] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Tutup pratinjau"
                className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md hover:bg-black/75"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="relative aspect-[16/10] w-full bg-black">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={
                    failedIds[activeItem.id]
                      ? "/images/fallback-kapao.svg"
                      : activeItem.imageUrl
                  }
                  alt={activeItem.title}
                  className="h-full w-full object-contain"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex(
                          (selectedIndex - 1 + images.length) % images.length
                        )
                      }
                      aria-label="Gambar sebelumnya"
                      className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((selectedIndex + 1) % images.length)
                      }
                      aria-label="Gambar berikutnya"
                      className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              <div className="p-6 text-[#F1F2E9]">
                <h3 className="font-display text-xl font-bold">{activeItem.title}</h3>
                {activeItem.caption && (
                  <p className="mt-1.5 text-sm leading-relaxed text-[#ADB8AA]">
                    {activeItem.caption}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
