"use client";

import { createContext, startTransition, useActionState, useContext, useEffect, useId, useRef } from "react";
import { Loader2 } from "lucide-react";
import type { FormState } from "@/lib/result";
import { Button, type ButtonStyleProps } from "./button";
import { cn } from "@/lib/utils";

const Ctx = createContext<{ errors: Record<string, string>; pending: boolean; uid: string }>({ errors: {}, pending: false, uid: "f" });
export const useFormCtx = () => useContext(Ctx);

type Props = {
  action: (prev: FormState, fd: FormData) => Promise<FormState>;
  children: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  submitVariant?: ButtonStyleProps["variant"];
  submitSize?: ButtonStyleProps["size"];
  hideSubmit?: boolean;
  /** Ubah FormData sebelum dikirim (mis. kompresi gambar). */
  transform?: (fd: FormData) => Promise<FormData>;
};

/**
 * Form untuk Server Action dengan state pending, pesan sukses/gagal, dan error per field.
 * Memakai onSubmit (bukan <form action>) supaya isian tidak ter-reset otomatis saat validasi gagal.
 */
export function ActionForm({ action, children, submitLabel, pendingLabel, className, resetOnSuccess, submitVariant, submitSize, hideSubmit, transform }: Props) {
  const [state, run, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const uid = useId();

  useEffect(() => {
    if (state?.success && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  const errors = state && !state.success ? (state.error.fields ?? {}) : {};

  return (
    <Ctx.Provider value={{ errors, pending, uid }}>
      <form
        ref={ref}
        className={className}
        onSubmit={async (e) => {
          e.preventDefault();
          if (pending) return;
          let fd = new FormData(e.currentTarget);
          if (transform) fd = await transform(fd);
          startTransition(() => run(fd));
        }}
        noValidate
      >
        {children}
        {!hideSubmit && (
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Button type="submit" variant={submitVariant} size={submitSize} disabled={pending} aria-busy={pending}>
              {pending && <Loader2 className="animate-spin" size={16} />}
              {pending ? (pendingLabel ?? "Menyimpan…") : submitLabel}
            </Button>
            <FormMessage state={state} />
          </div>
        )}
      </form>
    </Ctx.Provider>
  );
}

export function FormMessage({ state, className }: { state: FormState; className?: string }) {
  if (!state) return <span aria-live="polite" />;
  return (
    <p
      role={state.success ? "status" : "alert"}
      aria-live="polite"
      className={cn("text-sm font-medium", state.success ? "text-primary" : "text-danger", className)}
    >
      {state.success ? state.message : state.error.message}
    </p>
  );
}

export function Field({
  name,
  label,
  hint,
  children,
  className,
}: {
  name: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { errors, uid } = useFormCtx();
  const err = errors[name];
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={`${uid}-${name}`} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && !err ? <p className="text-xs text-muted">{hint}</p> : null}
      {err ? (
        <p id={`${uid}-${name}-error`} role="alert" className="text-xs font-medium text-danger">
          {err}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ name, className, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { name: string }) {
  const { errors, uid } = useFormCtx();
  return <input id={`${uid}-${name}`} name={name} aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `${uid}-${name}-error` : undefined} className={cn("field", className)} {...rest} />;
}

export function Textarea({ name, className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { name: string }) {
  const { errors, uid } = useFormCtx();
  return <textarea id={`${uid}-${name}`} name={name} aria-invalid={errors[name] ? true : undefined} className={cn("field min-h-28 resize-y", className)} {...rest} />;
}

export function Select({ name, className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement> & { name: string }) {
  const { errors, uid } = useFormCtx();
  return (
    <select id={`${uid}-${name}`} name={name} aria-invalid={errors[name] ? true : undefined} className={cn("field appearance-none bg-[length:1rem] bg-[position:right_1rem_center] bg-no-repeat pr-10", className)} {...rest}>
      {children}
    </select>
  );
}
