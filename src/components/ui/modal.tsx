"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
};

/** Modal Radix (fokus & aksesibilitas) dengan transisi spring dari Motion. */
export function Modal({ open, onOpenChange, title, description, children, className }: Props) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-[80] bg-[rgb(var(--scrim)/0.6)] backdrop-blur-[2px]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />
            </Dialog.Overlay>
            <div className="pointer-events-none fixed inset-0 z-[90] grid place-items-center p-4" data-lenis-prevent>
              <Dialog.Content asChild forceMount>
                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className={cn(
                    "pointer-events-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-outline bg-surface p-6 text-fg shadow-2xl sm:p-8",
                    className,
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Dialog.Title className="font-display text-xl font-bold">{title}</Dialog.Title>
                      {description ? <Dialog.Description className="mt-1 text-sm text-muted">{description}</Dialog.Description> : null}
                    </div>
                    <Dialog.Close className="state-layer -mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-full" aria-label="Tutup">
                      <X size={18} />
                    </Dialog.Close>
                  </div>
                  <div className="mt-5">{children}</div>
                </motion.div>
              </Dialog.Content>
            </div>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
