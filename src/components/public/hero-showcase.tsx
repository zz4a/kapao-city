"use client";

import React, { useEffect, useState } from "react";
import { ArrowDownRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import type { GalleryImage } from "@/db/schema";
import { SplitHeading } from "@/components/motion/split-heading";

interface HeroShowcaseProps {
  images: GalleryImage[];
  tagline: string;
  heading: string;
  subheading: string;
  ctaText: string;
}

export function HeroShowcase({
  images,
  tagline,
  heading,
  subheading,
  ctaText,
}: HeroShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (images.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [images.length]);

  const currentSlide = images[activeIndex] || images[0];
  const resolvedSrc =
    currentSlide && !failedUrls[currentSlide.id]
      ? currentSlide.imageUrl
      : "/images/fallback-kapao.svg";

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <section
      id="top"
      className="relative min-h-[92vh] w-full overflow-hidden pt-24 pb-10 sm:min-h-[95vh] sm:pt-28"
    >
      {/* Background Photographic Canvas */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide?.id || "fallback"}
            initial={{ opacity: 0.25, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={resolvedSrc}
              alt={currentSlide?.title || "Kapao City Landscape"}
              onError={() => {
                if (currentSlide) {
                  setFailedUrls((prev) => ({ ...prev, [currentSlide.id]: true }));
                }
              }}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Scrim gradient for readable foreground contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,23,19,0.52) 0%, rgba(16,23,19,0.34) 42%, rgba(16,23,19,0.86) 100%)",
          }}
        />
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-between px-4 sm:px-6 lg:px-8">
        <div className="mt-6 max-w-3xl sm:mt-12">
          <div className="liquid-glass-pill mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium text-[#F1F2E9]">
            <Sparkles className="h-3.5 w-3.5 text-[#A6C98A]" />
            <span>{tagline}</span>
          </div>

          <SplitHeading
            as="h1"
            text={heading}
            triggerOnScroll={false}
            className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-[#F1F2E9] sm:text-5xl lg:text-6xl"
          />

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#E2E7DC] sm:text-lg">
            {subheading}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#guestbook"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#A6C98A] px-6 py-3.5 text-sm font-semibold text-[#12210C] shadow-lg transition-transform hover:scale-[1.02] active:scale-[0.98] sm:text-base"
            >
              <span>{ctaText}</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>
            <a
              href="#gallery"
              className="liquid-glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-[#F1F2E9] transition-colors hover:bg-white/15"
            >
              Jelajahi Galeri
            </a>
          </div>
        </div>

        {/* Bottom Photographic Caption & Slide Controls */}
        <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-end">
          <div className="liquid-glass max-w-md rounded-2xl p-4 text-[#F1F2E9]">
            <p className="text-[11px] font-semibold tracking-wider text-[#A6C98A] uppercase">
              Sorotan Visual {images.length > 0 ? `${activeIndex + 1} / ${images.length}` : ""}
            </p>
            <p className="font-display mt-1 text-base font-semibold">
              {currentSlide?.title || "Kapao City"}
            </p>
            {currentSlide?.caption && (
              <p className="mt-1 text-xs leading-relaxed text-[#D7DDD2]">
                {currentSlide.caption}
              </p>
            )}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Tampilkan foto ${idx + 1}: ${img.title}`}
                    className={`h-2 rounded-full transition-all ${
                      idx === activeIndex
                        ? "w-8 bg-[#A6C98A]"
                        : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Foto sebelumnya"
                  className="liquid-glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#F1F2E9] transition hover:bg-white/15"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Foto berikutnya"
                  className="liquid-glass-pill flex h-10 w-10 items-center justify-center rounded-full text-[#F1F2E9] transition hover:bg-white/15"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
