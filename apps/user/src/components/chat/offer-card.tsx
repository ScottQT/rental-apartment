"use client";

import React from "react";
import { motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatOffer } from "@/modules/chat/types";

function money(n: number, locale: string) {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(n);
}

export function OfferCard({
  offer,
  isLandlord,
  disabled,
  onAccept,
  onReject,
  showLeaseDepositActions,
  leaseDepositBusy,
  onPayLeaseDeposit,
}: {
  offer: ChatOffer;
  isLandlord: boolean;
  disabled?: boolean;
  onAccept: () => void;
  onReject: () => void;
  /** Người thuê: đã chấp nhận offer và còn cọc lease chưa trả */
  showLeaseDepositActions?: boolean;
  leaseDepositBusy?: boolean;
  onPayLeaseDeposit?: (method: "MOMO" | "VNPAY" | "BANK") => void;
}) {
  const t = useTranslations("Chat");
  const locale = useLocale();

  const statusTone =
    offer.status === "accepted" ? "success" : offer.status === "rejected" ? "danger" : "warning";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "max-w-[280px] rounded-2xl border border-border bg-card p-3 shadow-sm",
        "ring-1 ring-black/[0.04] dark:ring-white/[0.06]",
      )}
    >
      <div className="text-xs font-medium text-muted">{t("rentOffer")}</div>
      <div className="mt-1 text-lg font-bold tabular-nums text-foreground">
        {money(offer.price, locale)}đ<span className="text-sm font-normal text-muted">/{t("monthShort")}</span>
      </div>
      <div className="mt-1 text-sm text-muted">
        {t("depositLabel")}: <span className="font-semibold text-foreground">{money(offer.deposit, locale)}đ</span>
      </div>
      <div className="mt-2">
        <span
          className={cn(
            "inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
            statusTone === "success" && "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
            statusTone === "danger" && "bg-red-500/15 text-red-700 dark:text-red-400",
            statusTone === "warning" && "bg-amber-500/15 text-amber-800 dark:text-amber-300",
          )}
        >
          {t(`offerStatus.${offer.status}`)}
        </span>
      </div>
      {isLandlord && offer.status === "pending" ? (
        <div className="mt-3 flex gap-2">
          <Button type="button" size="sm" className="flex-1" disabled={disabled} onClick={onAccept}>
            {t("accept")}
          </Button>
          <Button type="button" size="sm" variant="secondary" className="flex-1" disabled={disabled} onClick={onReject}>
            {t("reject")}
          </Button>
        </div>
      ) : null}
      {showLeaseDepositActions && onPayLeaseDeposit ? (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          <div className="text-xs font-medium text-foreground">{t("payLeaseDepositTitle")}</div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={leaseDepositBusy}
              onClick={() => onPayLeaseDeposit("MOMO")}
            >
              MoMo
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={leaseDepositBusy}
              onClick={() => onPayLeaseDeposit("VNPAY")}
            >
              VNPay
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={leaseDepositBusy}
              onClick={() => onPayLeaseDeposit("BANK")}
            >
              {t("payBank")}
            </Button>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}
