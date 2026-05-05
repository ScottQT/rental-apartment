"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useRouter } from "@/i18n/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { createChatSocket } from "./socket";
import { mergeChatMessages } from "./merge-messages";
import type { ChatMessage, ConversationRow } from "./types";
import { fetchConversations } from "./api";

const ChatSocketContext = createContext<Socket | null>(null);

const qk = {
  conversations: ["chat", "conversations"] as const,
  messages: (id: string) => ["chat", "messages", id] as const,
};

export function ChatSocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const router = useRouter();
  const t = useTranslations("Chat");
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!user) {
      setSocket(null);
      return;
    }
    const s = createChatSocket(user.id, user.role);
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [user?.id, user?.role]);

  useEffect(() => {
    if (!socket) return;

    const syncRooms = () => socket.emit("sync_conversation_rooms", {});
    syncRooms();
    socket.on("connect", syncRooms);

    const refreshConversationList = () => {
      void qc.fetchQuery({ queryKey: qk.conversations, queryFn: fetchConversations });
    };

    const onListRefresh = () => {
      refreshConversationList();
      if (user) {
        toast.message(t("toastNewConversationTitle"), {
          description: t("toastNewConversationBody"),
          duration: 10_000,
          action: {
            label: t("openChat"),
            onClick: () => router.push("/chat"),
          },
        });
      }
    };

    const onMsg = (msg: ChatMessage) => {
      qc.setQueryData(qk.messages(msg.conversationId), (old) =>
        mergeChatMessages(Array.isArray(old) ? old : [], msg),
      );

      if (user && msg.senderId !== user.id) {
        const desc =
          msg.type === "OFFER"
            ? t("toastOfferPreview")
            : msg.type === "IMAGE"
              ? t("toastImagePreview")
              : msg.type === "CONTRACT"
                ? t("toastContractPreview")
                : (msg.body ?? "").trim().slice(0, 120) || t("toastNewMessageBody");
        toast.message(t("toastNewMessageTitle"), {
          description: desc,
          duration: 10_000,
          action: {
            label: t("openChat"),
            onClick: () => router.push(`/chat?c=${encodeURIComponent(msg.conversationId)}`),
          },
        });
      }

      qc.setQueryData(qk.conversations, (old): ConversationRow[] => {
        const list = Array.isArray(old) ? old : [];
        const idx = list.findIndex((c) => c.id === msg.conversationId);
        const preview =
          msg.type === "OFFER"
            ? "💬 Offer"
            : msg.type === "IMAGE"
              ? "📷 Image"
              : msg.type === "CONTRACT"
                ? "📄 Contract"
                : (msg.body ?? "").slice(0, 120);
        const lastMessage = {
          id: msg.id,
          preview,
          createdAt: msg.createdAt,
          senderId: msg.senderId,
        };
        if (idx >= 0) {
          const row = list[idx];
          const bumped = { ...row, lastMessage };
          return [bumped, ...list.filter((_, j) => j !== idx)];
        }
        return list;
      });

      void qc.fetchQuery({ queryKey: qk.conversations, queryFn: fetchConversations });
    };

    const onOfferUpdated = (payload: { conversationId?: string }) => {
      if (!payload.conversationId) return;
      void qc.invalidateQueries({ queryKey: qk.messages(payload.conversationId) });
      void qc.fetchQuery({ queryKey: qk.conversations, queryFn: fetchConversations });
    };

    const onRead = () => {
      void qc.fetchQuery({ queryKey: qk.conversations, queryFn: fetchConversations });
    };

    socket.on("conversation_list_refresh", onListRefresh);
    socket.on("receive_message", onMsg);
    socket.on("offer_updated", onOfferUpdated);
    socket.on("message_read", onRead);

    return () => {
      socket.off("connect", syncRooms);
      socket.off("conversation_list_refresh", onListRefresh);
      socket.off("receive_message", onMsg);
      socket.off("offer_updated", onOfferUpdated);
      socket.off("message_read", onRead);
    };
  }, [socket, qc, user, router, t]);

  return <ChatSocketContext.Provider value={socket}>{children}</ChatSocketContext.Provider>;
}

export function useChatSocket() {
  return useContext(ChatSocketContext);
}
