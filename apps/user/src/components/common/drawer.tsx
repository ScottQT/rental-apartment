"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIsLg } from "@/hooks/use-is-lg";

export function Drawer({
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
  const isLg = useIsLg();

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40" aria-modal="true">
          <motion.button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            initial={isLg ? { x: "100%" } : { y: "100%" }}
            animate={isLg ? { x: 0, y: 0 } : { y: 0, x: 0 }}
            exit={isLg ? { x: "100%" } : { y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className={cn(
              "absolute overflow-y-auto border border-border bg-card shadow-2xl",
              "max-lg:bottom-0 max-lg:left-0 max-lg:right-0 max-lg:max-h-[88vh] max-lg:rounded-t-3xl max-lg:p-4 max-lg:pb-[max(1rem,env(safe-area-inset-bottom))]",
              "lg:right-0 lg:top-0 lg:h-full lg:w-full lg:max-w-md lg:rounded-none lg:border-l lg:p-4",
            )}
            onClick={(e: React.MouseEvent) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-muted lg:hidden" aria-hidden />
            <div className="mb-3 flex min-h-[44px] items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-foreground">{title}</h3>
              <button
                type="button"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-sm text-primary"
                onClick={onClose}
              >
                ✕
              </button>
            </div>
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
