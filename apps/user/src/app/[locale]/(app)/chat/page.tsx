"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useConversations, useChat } from "@/modules/chat/use-chat";
import { useOffer } from "@/modules/chat/use-offer";
import { useContract } from "@/hooks/use-contract";
import { usePayment } from "@/hooks/use-payment";
import * as chatApi from "@/modules/chat/api";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useChatSocket } from "@/modules/chat/chat-socket-context";
import { ChatLayout } from "@/components/chat/chat-layout";
import { canTenantSuggestPrice } from "@/modules/chat/offer-eligibility";
import { ConversationList } from "@/components/chat/conversation-list";
import { ChatWindow } from "@/components/chat/chat-window";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ChatPage() {
  return <ChatPageInner />;
}

function ChatPageInner() {
  const t = useTranslations("Chat");
  const { user, role } = useCurrentUser();
  const searchParams = useSearchParams();
  const convs = useConversations();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [mobilePanel, setMobilePanel] = React.useState<"list" | "chat">("list");
  const [offerOpen, setOfferOpen] = React.useState(false);
  const [offerPrice, setOfferPrice] = React.useState("");
  const [offerDeposit, setOfferDeposit] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const bootKey = React.useRef<string | null>(null);
  const chatSocket = useChatSocket();

  const createConv = useMutation({
    mutationFn: chatApi.createConversation,
    onSuccess: (data) => {
      setSelectedId(data.id);
      setMobilePanel("chat");
      void convs.refetch();
      chatSocket?.emit("sync_conversation_rooms", {});
    },
    onError: (e: Error) => toast.error(e.message),
  });

  React.useEffect(() => {
    const roomId = searchParams.get("roomId");
    if (!roomId || !user) return;
    const tenantId = searchParams.get("tenantId") ?? "";
    const key = `${roomId}:${tenantId}`;
    if (bootKey.current === key) return;
    bootKey.current = key;
    createConv.mutate({ roomId, tenantId: tenantId || undefined });
    // createConv identity is stable enough; avoid re-running on mutation object churn
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only room bootstrap from URL
  }, [searchParams, user]);

  React.useEffect(() => {
    if (selectedId || !convs.data?.length || searchParams.get("roomId")) return;
    setSelectedId(convs.data[0].id);
  }, [convs.data, selectedId, searchParams]);

  const focusConversationId = searchParams.get("c");
  React.useEffect(() => {
    if (!focusConversationId || !convs.data?.length) return;
    const hit = convs.data.some((row) => row.id === focusConversationId);
    if (hit) {
      setSelectedId(focusConversationId);
      setMobilePanel("chat");
    }
  }, [focusConversationId, convs.data]);

  const active = convs.data?.find((c) => c.id === selectedId) ?? null;

  const chat = useChat(selectedId);
  const offers = useOffer();
  const contracts = useContract();
  const payments = usePayment();

  const onSelect = (id: string) => {
    setSelectedId(id);
    setMobilePanel("chat");
  };

  const typingPeer = Boolean(chat.typingUserId);
  const tenantCanSuggestPrice = role === "tenant" && canTenantSuggestPrice(chat.messages);

  React.useEffect(() => {
    if (!tenantCanSuggestPrice) setOfferOpen(false);
  }, [tenantCanSuggestPrice]);

  const submitOffer = () => {
    if (!selectedId) return;
    const price = Number(offerPrice);
    const deposit = Number(offerDeposit);
    if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(deposit) || deposit < 0) {
      toast.error(t("invalidOffer"));
      return;
    }
    offers.createOffer.mutate(
      { conversationId: selectedId, price, deposit },
      {
        onSuccess: () => {
          setOfferOpen(false);
          setOfferPrice("");
          setOfferDeposit("");
          toast.success(t("offerSent"));
        },
        onError: (e: Error) => toast.error(e.message),
      },
    );
  };

  return (
    <WorkspaceLayout title={t("title")}>
      <div className="-mx-4 -mt-2 md:-mx-6">
        <ChatLayout
          list={
            <div
              className={cn(
                "flex h-full min-h-0 min-w-0 flex-col",
                mobilePanel === "chat" && "hidden lg:flex",
              )}
            >
              <ConversationList items={convs.data ?? []} selectedId={selectedId} onSelect={onSelect} />
            </div>
          }
          chat={
            <div
              className={cn(
                "flex min-h-0 min-w-0 flex-1 flex-col",
                mobilePanel === "list" && "hidden lg:flex",
              )}
            >
              <ChatWindow
                conversation={active}
                messages={chat.messages}
                currentUserId={user?.id ?? ""}
                isTenant={role === "tenant"}
                canSuggestPrice={tenantCanSuggestPrice}
                isLoading={chat.isLoading}
                typingPeer={typingPeer}
                socketConnected={chat.socketConnected}
                showBack={mobilePanel === "chat"}
                onBack={() => setMobilePanel("list")}
                onSend={async (text) => {
                  setSending(true);
                  try {
                    await chat.sendMessage(text);
                  } finally {
                    setSending(false);
                  }
                }}
                onSendImage={async (url) => {
                  setSending(true);
                  try {
                    await chat.sendImage(url);
                  } finally {
                    setSending(false);
                  }
                }}
                onTyping={chat.emitTyping}
                onOpenOffer={() => setOfferOpen(true)}
                onAcceptOffer={(id) =>
                  offers.acceptOffer.mutate(id, {
                    onSuccess: (res) => {
                      toast.success(t("offerAccepted"));
                      if (res?.requiresDepositPayment) {
                        toast.message(t("offerAcceptedDepositHint"));
                      }
                    },
                    onError: (e: Error) => toast.error(e.message),
                  })
                }
                onRejectOffer={(id) =>
                  offers.rejectOffer.mutate(id, {
                    onSuccess: () => toast.success(t("offerRejected")),
                    onError: (e: Error) => toast.error(e.message),
                  })
                }
                onAcceptContract={(id) =>
                  contracts.acceptContract.mutate(id, {
                    onSuccess: (res) => {
                      toast.success(t("contractAccepted"));
                      if (res?.requiresDepositPayment) {
                        toast.message(t("contractPayDepositHint"));
                      }
                    },
                    onError: (e: Error) => toast.error(e.message),
                  })
                }
                onRejectContract={(id) =>
                  contracts.rejectContract.mutate(id, {
                    onSuccess: () => toast.success(t("contractRejected")),
                    onError: (e: Error) => toast.error(e.message),
                  })
                }
                contractBusy={contracts.acceptContract.isPending || contracts.rejectContract.isPending}
                offerBusy={offers.acceptOffer.isPending || offers.rejectOffer.isPending}
                leaseDepositBusy={payments.payDeposit.isPending}
                onPayLeaseDeposit={(leaseContractId, method) =>
                  payments.payDeposit.mutate(
                    { leaseContractId, method },
                    {
                      onSuccess: (r) => toast.success(r.success ? t("depositPaid") : t("depositPayFailed")),
                      onError: (e: Error) => toast.error(e.message),
                    },
                  )
                }
                inputBusy={sending}
              />
            </div>
          }
        />
      </div>

      {offerOpen ? (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-4 shadow-xl">
            <h3 className="text-lg font-semibold">{t("suggestPrice")}</h3>
            <div className="mt-3 space-y-3">
              <label className="block text-sm">
                <span className="text-muted">{t("price")}</span>
                <Input
                  type="number"
                  min={0}
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="mt-1"
                />
              </label>
              <label className="block text-sm">
                <span className="text-muted">{t("deposit")}</span>
                <Input
                  type="number"
                  min={0}
                  value={offerDeposit}
                  onChange={(e) => setOfferDeposit(e.target.value)}
                  className="mt-1"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setOfferOpen(false)}>
                {t("cancel")}
              </Button>
              <Button type="button" disabled={offers.createOffer.isPending} onClick={submitOffer}>
                {t("sendOffer")}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </WorkspaceLayout>
  );
}
