"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Images, LayoutDashboard, Leaf, LogOut, PenLine, Settings, Users, UsersRound } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin/dashboard", label: "Ringkasan", Icon: LayoutDashboard },
  { href: "/admin/visitors", label: "Pengunjung", Icon: UsersRound },
  { href: "/admin/gallery", label: "Galeri", Icon: Images },
  { href: "/admin/content", label: "Konten", Icon: PenLine },
  { href: "/admin/settings", label: "Pengaturan", Icon: Settings },
  { href: "/admin/users", label: "Administrator", Icon: Users, superOnly: true },
];

export function Sidebar({ name, role }: { name: string; role: string }) {
  const path = usePathname();
  const nav = items.filter((i) => !i.superOnly || role === "superadmin");
  return (
    <aside className="border-b border-outline bg-surface md:fixed md:inset-y-0 md:left-0 md:w-64 md:border-b-0 md:border-r">
      <div className="flex items-center gap-3 px-4 py-3 md:flex-col md:items-stretch md:gap-8 md:p-6 md:h-full">
        <Link href="/admin/dashboard" className="flex items-center gap-2 font-display text-lg font-extrabold">
          <Leaf size={20} className="text-primary" aria-hidden /> Kapao City
        </Link>
        <nav aria-label="Menu admin" className="-mx-1 flex flex-1 gap-1 overflow-x-auto md:mx-0 md:flex-col md:overflow-visible">
          {nav.map(({ href, label, Icon }) => {
            const active = path === href || path.startsWith(href + "/");
            return (
              <Link key={href} href={href} aria-current={active ? "page" : undefined}
                className={cn("state-layer flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-sm font-medium", active ? "bg-container text-on-container" : "text-muted")}>
                <Icon size={18} aria-hidden /> {label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 md:flex-col md:items-stretch">
          <div className="hidden md:block">
            <p className="truncate text-sm font-semibold">{name}</p>
            <p className="text-xs text-muted">{role}</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logoutAction}>
              <button type="submit" className="state-layer inline-flex h-11 items-center gap-2 rounded-full border border-outline px-4 text-sm font-medium">
                <LogOut size={16} aria-hidden /> <span className="hidden sm:inline">Keluar</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </aside>
  );
}
