"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" aria-modal="true">
          <motion.button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            initial={{ y: "100%", opacity: 0.96 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.96 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className={cn(
              "relative z-10 w-full max-h-[90vh] overflow-y-auto rounded-t-3xl border border-border bg-card p-4 shadow-2xl",
              "pb-[max(1rem,env(safe-area-inset-bottom))] sm:max-h-[min(90vh,40rem)] sm:max-w-lg sm:rounded-2xl sm:pb-4",
            )}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted sm:hidden" aria-hidden />
            <div className="mb-3 flex min-h-[44px] items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
              <button type="button" className="min-h-[44px] min-w-[44px] px-2 text-sm text-primary" onClick={onClose}>
                ✕
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
