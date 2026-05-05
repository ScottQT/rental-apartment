"use client";

import React from "react";
import { motion } from "framer-motion";
import { useLocale } from "next-intl";
import { cn } from "@/lib/utils";
import { apiAssetUrl } from "@/lib/asset-url";
import type { ChatMessage } from "@/modules/chat/types";
import { ContractMessageCard } from "./contract-message-card";
import { OfferCard } from "./offer-card";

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

export function MessageItem({
  message,
  isOwn,
  showOfferActions,
  offerLoading,
  onAcceptOffer,
  onRejectOffer,
  onAcceptContract,
  onRejectContract,
  contractLoading,
  isTenant,
  leaseDepositBusy,
  onPayLeaseDeposit,
}: {
  message: ChatMessage;
  isOwn: boolean;
  showOfferActions: boolean;
  offerLoading?: boolean;
  onAcceptOffer?: (offerId: string) => void;
  onRejectOffer?: (offerId: string) => void;
  onAcceptContract?: (documentId: string) => void;
  onRejectContract?: (documentId: string) => void;
  contractLoading?: boolean;
  isTenant?: boolean;
  leaseDepositBusy?: boolean;
  onPayLeaseDeposit?: (leaseContractId: string, method: "MOMO" | "VNPAY" | "BANK") => void;
}) {
  const locale = useLocale();

  if (message.type === "CONTRACT" && message.contract) {
    return (
      <ContractMessageCard
        contract={message.contract}
        createdAt={message.createdAt}
        isOwn={isOwn}
        isTenant={Boolean(isTenant)}
        locale={locale}
        busy={contractLoading}
        onAccept={onAcceptContract}
        onReject={onRejectContract}
      />
    );
  }

  if (message.type === "OFFER" && message.offer) {
    const off = message.offer;
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("flex w-full", isOwn ? "justify-end" : "justify-start")}
      >
        <OfferCard
          offer={off}
          isLandlord={showOfferActions}
          disabled={offerLoading}
          onAccept={() => onAcceptOffer?.(off.id)}
          onReject={() => onRejectOffer?.(off.id)}
          showLeaseDepositActions={
            Boolean(isTenant && off.status === "accepted" && off.requiresDepositPayment && off.leaseContractId)
          }
          leaseDepositBusy={leaseDepositBusy}
          onPayLeaseDeposit={
            onPayLeaseDeposit && off.leaseContractId
              ? (method) => {
                  const leaseId = off.leaseContractId;
                  if (leaseId) onPayLeaseDeposit(leaseId, method);
                }
              : undefined
          }
        />
      </motion.div>
    );
  }

  if (message.type === "IMAGE" && message.imageUrl) {
    const src = apiAssetUrl(message.imageUrl);
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn("flex w-full flex-col gap-1", isOwn ? "items-end" : "items-start")}
      >
        <a href={src} target="_blank" rel="noreferrer" className="block max-w-[min(280px,85%)] overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="max-h-64 w-full object-cover" />
        </a>
        <span className="text-[10px] text-muted">{timeLabel(message.createdAt, locale)}</span>
      </motion.div>
    );
  }

  const text = message.body ?? "";
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex w-full flex-col gap-0.5", isOwn ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[min(360px,85%)] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted-bg text-foreground",
        )}
      >
        <p className="whitespace-pre-wrap break-words">{text}</p>
      </div>
      <span className={cn("text-[10px]", isOwn ? "text-primary/80" : "text-muted")}>
        {timeLabel(message.createdAt, locale)}
      </span>
    </motion.div>
  );
}
