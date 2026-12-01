"use client";

import React from "react";
import { Compass, BookOpenCheck } from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";

interface FloatingNavProps {
  siteName: string;
  ctaText: string;
}

export function FloatingNav({ siteName, ctaText }: FloatingNavProps) {
  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4 sm:px-6">
      <nav
        aria-label="Navigasi Utama"
        className="liquid-glass-pill mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-full px-3.5 py-2 sm:px-5"
      >
        <a
          href="#top"
          className="flex items-center gap-2.5 rounded-full py-1 pr-2 text-sm font-semibold tracking-tight text-[var(--text-primary)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-sm">
            <Compass className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-bold">{siteName}</span>
        </a>

        <div className="hidden items-center gap-6 text-sm font-medium text-[var(--text-secondary)] md:flex">
          <a
            href="#about"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Tentang
          </a>
          <a
            href="#gallery"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Galeri
          </a>
          <a
            href="#guestbook"
            className="transition-colors hover:text-[var(--text-primary)]"
          >
            Buku Tamu
          </a>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <a
            href="#guestbook"
            className="m3-primary-btn inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold sm:text-sm"
          >
            <BookOpenCheck className="h-4 w-4" />
            <span>{ctaText}</span>
          </a>
        </div>
      </nav>
    </header>
  );
}
