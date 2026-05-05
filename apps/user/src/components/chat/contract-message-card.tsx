"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ChatContractSummary } from "@/modules/chat/types";
import { Button } from "@/components/ui/button";

function timeLabel(iso: string, locale: string) {
  try {
    const d = new Date(iso);
    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}

export function ContractMessageCard({
  contract,
  createdAt,
  isOwn,
  isTenant,
  locale,
  busy,
  onAccept,
  onReject,
}: {
  contract: ChatContractSummary;
  createdAt: string;
  isOwn: boolean;
  isTenant: boolean;
  locale: string;
  busy?: boolean;
  onAccept?: (id: string) => void;
  onReject?: (id: string) => void;
}) {
  const t = useTranslations("Contract.chatCard");
  const sent = contract.status === "sent";
  const showTenantActions = isTenant && sent && !isOwn;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex w-full flex-col gap-2", isOwn ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[min(340px,92%)] overflow-hidden rounded-2xl border border-border bg-card shadow-sm",
          isOwn ? "border-primary/30" : "",
        )}
      >
        <div className="flex items-start gap-3 border-b border-border bg-muted-bg/40 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-foreground">{t("title")}</div>
            <p className="mt-0.5 line-clamp-3 text-xs text-muted">
              {contract.preview || t("noPreview")}
              {contract.hasFile ? ` · ${t("hasFile")}` : ""}
            </p>
            <div className="mt-1 text-[10px] uppercase tracking-wide text-muted">
              {contract.status} · {t("depositLabel")}: {contract.depositAmount.toLocaleString()} đ
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 px-3 py-2.5">
          <Link
            href={`/contracts/${contract.id}`}
            className="inline-flex h-9 min-h-0 items-center justify-center rounded-xl border border-border bg-muted-bg px-3 text-sm font-medium text-foreground hover:bg-card"
          >
            {t("view")}
          </Link>
          {showTenantActions ? (
            <>
              <Button
                type="button"
                size="sm"
                disabled={busy}
                onClick={() => onAccept?.(contract.id)}
              >
                {t("accept")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => onReject?.(contract.id)}
              >
                {t("reject")}
              </Button>
            </>
          ) : null}
        </div>
      </div>
      <span className={cn("text-[10px]", isOwn ? "text-primary/80" : "text-muted")}>
        {timeLabel(createdAt, locale)}
      </span>
    </motion.div>
  );
}
