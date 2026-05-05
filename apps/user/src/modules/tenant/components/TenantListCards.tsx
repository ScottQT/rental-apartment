"use client";

import { ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import type { TenantListItem } from "../types";
import { cn } from "@/lib/utils";

export function TenantListCards({
  data,
  onView,
}: {
  data: TenantListItem[];
  onView: (tenantId: string) => void;
}) {
  const t = useTranslations("Tenant");
  const tc = useTranslations("Common");

  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-muted">{t("listEmpty")}</p>;
  }

  return (
    <ul className="space-y-3">
      {data.map((r, i) => (
        <motion.li
          key={r.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: Math.min(i * 0.04, 0.24) }}
        >
          <button
            type="button"
            onClick={() => onView(r.id)}
            className={cn(
              "flex w-full min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left shadow-sm transition-all",
              "active:scale-[0.99] hover:border-primary/25 hover:shadow-md",
            )}
          >
            <div className="min-w-0 flex-1">
              <div className="font-semibold text-foreground">{r.name}</div>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span>
                  {t("tableRoom")}: {r.room?.room_number ?? "—"}
                </span>
                <span>
                  {t("tableStatus")}: {r.status}
                </span>
                <span className={r.debt ? "font-medium text-red-600" : "text-green-600"}>
                  {t("tableDebt")}: {r.debt ? tc("yes") : tc("no")}
                </span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
          </button>
        </motion.li>
      ))}
    </ul>
  );
}
