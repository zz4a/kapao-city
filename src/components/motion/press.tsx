"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Umpan balik tekan/hover berbasis spring untuk tombol & tautan. */
export function Press({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.span
      className={cn("inline-block", className)}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 26 }}
    >
      {children}
    </motion.span>
  );
}
