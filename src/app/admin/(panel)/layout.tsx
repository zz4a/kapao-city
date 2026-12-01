import type { Metadata } from "next";
import { Sidebar } from "@/components/admin/sidebar";
import { requirePageAdmin } from "@/lib/auth/guard";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Admin" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requirePageAdmin("viewer");
  return (
    <div className="min-h-dvh">
      <Sidebar name={admin.name} role={admin.role} />
      <main className="admin-fade mx-auto max-w-6xl px-4 py-8 sm:px-8 md:ml-64 md:max-w-none md:px-12 md:py-12">{children}</main>
    </div>
  );
}
