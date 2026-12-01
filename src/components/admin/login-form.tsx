"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LockKeyhole, AlertCircle } from "lucide-react";
import { loginAdminAction } from "@/actions/auth";

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") || "/admin/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setError("");
    setPending(true);

    try {
      const fd = new FormData();
      fd.append("email", email);
      fd.append("password", password);
      fd.append("next", nextUrl);

      const res = await loginAdminAction(fd);
      if (!res.success) {
        setError(res.error.message);
        return;
      }

      router.push(res.data.redirectTo);
      router.refresh();
    } catch {
      setError("Terjadi gangguan jaringan saat mencoba masuk.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[var(--danger)]/40 bg-[var(--danger-container)]/65 p-3.5 text-xs text-[var(--text-primary)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
        >
          Email Administrator
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@kapaocity.id"
          className="m3-input w-full px-4 py-3 text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-1.5 block text-xs font-semibold text-[var(--text-primary)]"
        >
          Kata Sandi
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          className="m3-input w-full px-4 py-3 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="m3-primary-btn inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Memverifikasi Sesi...</span>
          </>
        ) : (
          <>
            <LockKeyhole className="h-4 w-4" />
            <span>Masuk ke Dashboard</span>
          </>
        )}
      </button>
    </form>
  );
}
