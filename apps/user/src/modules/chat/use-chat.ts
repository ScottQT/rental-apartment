"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useChatSocket } from "./chat-socket-context";
import * as api from "./api";
import type { ChatMessage } from "./types";
import { mergeChatMessages } from "./merge-messages";

const qk = {
  conversations: ["chat", "conversations"] as const,
  messages: (id: string) => ["chat", "messages", id] as const,
};

export function useConversations() {
  return useQuery({
    queryKey: qk.conversations,
    queryFn: api.fetchConversations,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  });
}

export function useChat(conversationId: string | null) {
  const socket = useChatSocket();
  const { user } = useCurrentUser();
  const qc = useQueryClient();
  const [typingUserId, setTypingUserId] = useState<string | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const messagesQuery = useQuery({
    queryKey: conversationId ? qk.messages(conversationId) : ["chat", "messages", "none"],
    queryFn: () => api.fetchMessages(conversationId!),
    enabled: Boolean(conversationId),
  });

  useEffect(() => {
    if (!socket || !conversationId) return;

    const join = () => {
      socket.emit("join_conversation", { conversationId }, () => {});
    };
    join();
    socket.on("connect", join);

    const onTyping = (payload: { conversationId?: string; userId?: string; typing?: boolean }) => {
      if (payload.conversationId !== conversationId || !payload.userId) return;
      if (user && payload.userId === user.id) return;
      if (typingTimer.current) clearTimeout(typingTimer.current);
      if (payload.typing) {
        setTypingUserId(payload.userId);
        typingTimer.current = setTimeout(() => setTypingUserId(null), 3000);
      } else {
        setTypingUserId(null);
      }
    };

    socket.on("user_typing", onTyping);

    return () => {
      socket.off("user_typing", onTyping);
      socket.off("connect", join);
      if (typingTimer.current) clearTimeout(typingTimer.current);
    };
  }, [socket, conversationId, user?.id]);

  useEffect(() => {
    if (!conversationId) return;
    api.markRead(conversationId).catch(() => {});
    socket?.emit("message_read", { conversationId });
  }, [conversationId, socket]);

  const sendMessage = useCallback(
    async (text: string) => {
      if (!conversationId) return;
      const trimmed = text.trim();
      if (!trimmed) return;
      const client_id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
      const created = await api.postMessage(conversationId, {
        type: "TEXT",
        body: trimmed,
        client_id,
      });
      qc.setQueryData<ChatMessage[]>(qk.messages(conversationId), (old) => mergeChatMessages(old ?? [], created));
      void qc.refetchQueries({ queryKey: qk.conversations });
    },
    [conversationId, qc],
  );

  const sendImage = useCallback(
    async (imageUrl: string) => {
      if (!conversationId || !imageUrl.trim()) return;
      const client_id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}`;
      const created = await api.postMessage(conversationId, {
        type: "IMAGE",
        image_url: imageUrl.trim(),
        client_id,
      });
      qc.setQueryData<ChatMessage[]>(qk.messages(conversationId), (old) => mergeChatMessages(old ?? [], created));
      void qc.refetchQueries({ queryKey: qk.conversations });
    },
    [conversationId, qc],
  );

  const emitTyping = useCallback(
    (typing: boolean) => {
      if (!socket || !conversationId) return;
      socket.emit("typing", { conversationId, typing });
    },
    [socket, conversationId],
  );

  const socketConnected = useMemo(() => Boolean(socket?.connected), [socket?.connected]);

  return {
    messages: messagesQuery.data ?? [],
    isLoading: messagesQuery.isLoading,
    error: messagesQuery.error,
    refetch: messagesQuery.refetch,
    sendMessage,
    sendImage,
    typingUserId,
    emitTyping,
    socketConnected,
  };
}
