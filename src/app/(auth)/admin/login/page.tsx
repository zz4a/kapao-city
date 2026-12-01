import React, { Suspense } from "react";
import Link from "next/link";
import { Compass, ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { ThemeToggle } from "@/components/theme-provider";

export const metadata = {
  title: "Login Administrator",
};

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="fixed top-5 right-5 z-20 flex items-center gap-2">
        <ThemeToggle />
      </div>

      <div className="liquid-glass-strong w-full max-w-md rounded-[2rem] p-8 sm:p-10">
        <div className="mb-7 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)]">
              <Compass className="h-5 w-5" />
            </span>
            <div>
              <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                Kapao City
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                Panel Administrasi Tertutup
              </p>
            </div>
          </div>
        </div>

        <Suspense fallback={<div className="py-8 text-center text-xs">Memuat formulir...</div>}>
          <AdminLoginForm />
        </Suspense>

        <div className="mt-7 border-t border-[var(--outline-subtle)] pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Halaman Publik</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
