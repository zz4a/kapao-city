"use client";

import { motion } from "motion/react";
import { Leaf } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { buttonStyles } from "@/components/ui/button";
import { Press } from "@/components/motion/press";

const links = [
  { href: "#tentang", label: "Tentang" },
  { href: "#galeri", label: "Galeri" },
];

export function Nav({ siteName, ctaText }: { siteName: string; ctaText: string }) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-6 sm:pt-5">
      <motion.nav
        aria-label="Navigasi utama"
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 28, delay: 0.1 }}
        className="pointer-events-auto flex w-full max-w-3xl items-center gap-2 rounded-full p-1.5 pl-4 glass glass-strong glass-lens text-fg"
      >
        <a href="#top" className="flex min-w-0 items-center gap-2 rounded-full font-display text-[0.95rem] font-extrabold">
          <Leaf size={18} className="shrink-0 text-primary" aria-hidden />
          <span className="truncate">{siteName}</span>
        </a>
        <ul className="ml-auto hidden items-center gap-1 sm:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="state-layer inline-flex h-10 items-center rounded-full px-4 text-sm font-medium">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="ml-auto flex items-center gap-1.5 sm:ml-1">
          <ThemeToggle className="!size-10 !shadow-none" />
          <Press>
            <a href="#buku-tamu" className={buttonStyles({ variant: "filled", size: "sm", className: "h-10" })}>
              {ctaText}
            </a>
          </Press>
        </div>
      </motion.nav>
    </header>
  );
}
