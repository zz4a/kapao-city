"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { ActionResult } from "@/lib/result";
import { Button, type ButtonStyleProps } from "./button";
import { Modal } from "./modal";

type Props = {
  action: () => Promise<ActionResult<unknown>>;
  title: string;
  description: string;
  confirmLabel?: string;
  redirectTo?: string;
  children: React.ReactNode;
} & ButtonStyleProps;

/** Tombol destruktif dengan dialog konfirmasi. */
export function ConfirmButton({ action, title, description, confirmLabel = "Hapus", redirectTo, children, variant = "dangerTonal", size = "sm", className }: Props) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  function confirm() {
    start(async () => {
      const r = await action();
      if (!r.success) return setError(r.error.message);
      setOpen(false);
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={() => { setError(null); setOpen(true); }}>
        {children}
      </Button>
      <Modal open={open} onOpenChange={(o) => !pending && setOpen(o)} title={title} description={description}>
        {error ? <p role="alert" className="mb-4 text-sm font-medium text-danger">{error}</p> : null}
        <div className="flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={pending}>Batal</Button>
          <Button variant="danger" onClick={confirm} disabled={pending}>
            {pending && <Loader2 className="animate-spin" size={16} />}
            {confirmLabel}
          </Button>
        </div>
      </Modal>
    </>
  );
}

/** Tombol aksi langsung (toggle, urutkan) dengan state pending dan pesan error singkat. */
export function ActionButton({ action, children, variant = "ghost", size = "icon", className, label, disabled }: {
  action: () => Promise<ActionResult<unknown>>;
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
} & ButtonStyleProps) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  return (
    <span className="inline-flex flex-col">
      <Button
        variant={variant}
        size={size}
        className={className}
        aria-label={label}
        title={label}
        disabled={pending || disabled}
        onClick={() =>
          start(async () => {
            const r = await action();
            setError(r.success ? null : r.error.message);
            if (r.success) router.refresh();
          })
        }
      >
        {pending ? <Loader2 className="animate-spin" size={16} /> : children}
      </Button>
      {error ? <span role="alert" className="mt-1 max-w-40 text-xs text-danger">{error}</span> : null}
    </span>
  );
}
