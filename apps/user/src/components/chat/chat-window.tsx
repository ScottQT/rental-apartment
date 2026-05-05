"use client";

import React from "react";
import { ArrowLeft, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ChatMessage, ConversationRow } from "@/modules/chat/types";
import { MessageItem } from "./message-item";
import { MessageInput } from "./message-input";

function peerInitial(label: string) {
  return label.trim().slice(0, 1).toUpperCase() || "?";
}

export function ChatWindow({
  conversation,
  messages,
  currentUserId,
  isTenant,
  canSuggestPrice,
  isLoading,
  typingPeer,
  socketConnected,
  onBack,
  showBack,
  onSend,
  onSendImage,
  onTyping,
  onOpenOffer,
  onAcceptOffer,
  onRejectOffer,
  onAcceptContract,
  onRejectContract,
  contractBusy,
  offerBusy,
  leaseDepositBusy,
  onPayLeaseDeposit,
  inputBusy,
}: {
  conversation: ConversationRow | null;
  messages: ChatMessage[];
  currentUserId: string;
  isTenant: boolean;
  /** false khi đã chấp nhận hợp đồng trong chat — ẩn nút đề xuất giá */
  canSuggestPrice: boolean;
  isLoading: boolean;
  typingPeer: boolean;
  socketConnected: boolean;
  onBack?: () => void;
  showBack?: boolean;
  onSend: (text: string) => Promise<void> | void;
  onSendImage: (url: string) => Promise<void> | void;
  onTyping: (typing: boolean) => void;
  onOpenOffer: () => void;
  onAcceptOffer: (id: string) => void;
  onRejectOffer: (id: string) => void;
  onAcceptContract?: (id: string) => void;
  onRejectContract?: (id: string) => void;
  contractBusy?: boolean;
  offerBusy?: boolean;
  leaseDepositBusy?: boolean;
  onPayLeaseDeposit?: (leaseContractId: string, method: "MOMO" | "VNPAY" | "BANK") => void;
  inputBusy?: boolean;
}) {
  const t = useTranslations("Chat");
  const bottomRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, typingPeer]);

  if (!conversation) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center bg-muted-bg/20 p-6 text-center">
        <p className="text-sm text-muted">{t("selectConversation")}</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-background">
      <header className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2.5">
        {showBack ? (
          <Button type="button" variant="ghost" className="h-10 w-10 shrink-0 p-0 lg:hidden" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
        ) : null}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
          {peerInitial(conversation.peer.label)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-foreground">{conversation.peer.label}</div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="truncate">
              {conversation.room.property.name} · {conversation.room.name}
            </span>
            {socketConnected ? (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {t("online")}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-amber-600">
                <WifiOff className="h-3 w-3" />
                {t("reconnecting")}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
        {isLoading ? (
          <div className="text-center text-sm text-muted">{t("loadingMessages")}</div>
        ) : (
          <div className="flex flex-col gap-3">
            {messages.map((m) => (
              <MessageItem
                key={m.id}
                message={m}
                isOwn={m.senderId === currentUserId}
                showOfferActions={!isTenant && m.type === "OFFER" && Boolean(m.offer)}
                offerLoading={offerBusy}
                onAcceptOffer={onAcceptOffer}
                onRejectOffer={onRejectOffer}
                isTenant={isTenant}
                contractLoading={contractBusy}
                onAcceptContract={onAcceptContract}
                onRejectContract={onRejectContract}
                leaseDepositBusy={leaseDepositBusy}
                onPayLeaseDeposit={onPayLeaseDeposit}
              />
            ))}
            {typingPeer ? (
              <div className="text-xs italic text-muted">
                {t("typing")}
                <span className="inline-block animate-pulse">…</span>
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <MessageInput
        onSend={onSend}
        onSendImage={onSendImage}
        onTyping={onTyping}
        canOffer={canSuggestPrice}
        onOpenOffer={onOpenOffer}
        canContract={!isTenant && Boolean(conversation)}
        contractHref={
          conversation
            ? `/landlord/contracts/new?roomId=${encodeURIComponent(conversation.room.id)}&tenantId=${encodeURIComponent(conversation.peer.id)}&conversationId=${encodeURIComponent(conversation.id)}`
            : undefined
        }
        busy={inputBusy}
      />
    </div>
  );
}
