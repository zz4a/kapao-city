import type { Metadata } from "next";
import { Leaf } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { ActionForm, Field, Input } from "@/components/ui/action-form";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const metadata: Metadata = { title: "Masuk admin", robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; expired?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="relative grid min-h-dvh place-items-center px-4">
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="w-full max-w-sm">
        <Leaf className="text-primary" size={28} aria-hidden />
        <h1 className="mt-5 text-4xl font-extrabold">Masuk ke dashboard</h1>
        <p className="mt-3 text-sm text-muted">Khusus pengelola Kapao City.</p>
        {sp.expired ? (
          <p role="status" className="mt-6 rounded-2xl bg-container p-3 text-sm text-on-container">Sesi Anda berakhir atau belum masuk. Silakan masuk kembali.</p>
        ) : null}
        <ActionForm action={loginAction} submitLabel="Masuk" pendingLabel="Memeriksa…" className="mt-8 space-y-5" submitSize="lg">
          <input type="hidden" name="next" value={sp.next ?? ""} />
          <Field name="email" label="Email"><Input name="email" type="email" autoComplete="username" required /></Field>
          <Field name="password" label="Password"><Input name="password" type="password" autoComplete="current-password" required /></Field>
        </ActionForm>
      </div>
    </main>
  );
}
