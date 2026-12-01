"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  LayoutDashboard,
  Users,
  Images,
  FileText,
  Settings,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";
import { logoutAdminAction } from "@/actions/auth";
import type { AdminSessionPayload } from "@/lib/auth/session";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/visitors", label: "Pengunjung", icon: Users },
  { href: "/admin/gallery", label: "Galeri & Hero", icon: Images },
  { href: "/admin/content", label: "Konten Landing", icon: FileText },
  { href: "/admin/settings", label: "Pengaturan", icon: Settings },
  { href: "/admin/users", label: "Admin & Audit", icon: ShieldCheck },
];

export function AdminShell({
  session,
  children,
}: {
  session: AdminSessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      {/* Top Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--outline-subtle)] bg-[var(--surface)]/90 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)]">
            <Compass className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-bold">Kapao Admin</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu Admin"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--outline)] bg-[var(--surface-elevated)]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1440px]">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between border-r border-[var(--outline-subtle)] bg-[var(--surface)] p-6 lg:flex">
          <div>
            <div className="flex items-center justify-between">
              <Link href="/admin/dashboard" className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--primary)] text-[var(--primary-foreground)]">
                  <Compass className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display text-base font-bold leading-tight">
                    Kapao City
                  </p>
                  <p className="text-[11px] font-medium text-[var(--text-secondary)]">
                    Guestbook Control
                  </p>
                </div>
              </Link>
              <ThemeToggle />
            </div>

            <nav aria-label="Menu Administrator" className="mt-8 space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[var(--primary-container)] font-semibold text-[var(--on-primary-container)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-3 border-t border-[var(--outline-subtle)] pt-5">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-between rounded-2xl border border-[var(--outline-subtle)] bg-[var(--surface-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--primary)]"
            >
              <span>Lihat Landing Page</span>
              <ExternalLink className="h-3.5 w-3.5 text-[var(--primary)]" />
            </Link>

            <div className="rounded-2xl bg-[var(--surface-elevated)] p-3.5">
              <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                {session.name}
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                {session.email}
              </p>
              <span className="mt-1.5 inline-block rounded-full bg-[var(--primary-container)] px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[var(--on-primary-container)]">
                {session.role === "super_admin" ? "Super Admin" : "Administrator"}
              </span>
            </div>

            <form action={logoutAdminAction}>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--outline)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--danger-container)]/50 hover:text-[var(--danger)]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar Sesi</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileMenuOpen(false)}>
            <div
              className="h-full w-72 bg-[var(--surface)] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <nav className="space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium ${
                        active
                          ? "bg-[var(--primary-container)] font-semibold text-[var(--on-primary-container)]"
                          : "text-[var(--text-secondary)]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 border-t border-[var(--outline-subtle)] pt-5">
                <form action={logoutAdminAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--outline)] px-4 py-2.5 text-xs font-semibold"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar Sesi</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
