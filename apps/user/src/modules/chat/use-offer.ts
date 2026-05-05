"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "./api";

const qk = {
  conversations: ["chat", "conversations"] as const,
  messages: (id: string) => ["chat", "messages", id] as const,
};

export function useOffer() {
  const qc = useQueryClient();

  const createOffer = useMutation({
    mutationFn: (vars: { conversationId: string; price: number; deposit: number }) =>
      api.createOffer(vars.conversationId, vars.price, vars.deposit),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: qk.messages(vars.conversationId) });
      void qc.refetchQueries({ queryKey: qk.conversations });
    },
  });

  const acceptOffer = useMutation({
    mutationFn: (offerId: string) => api.acceptOffer(offerId),
    onSuccess: () => {
      void qc.refetchQueries({ queryKey: qk.conversations });
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "chat" && q.queryKey[1] === "messages" });
    },
  });

  const rejectOffer = useMutation({
    mutationFn: (offerId: string) => api.rejectOffer(offerId),
    onSuccess: () => {
      void qc.refetchQueries({ queryKey: qk.conversations });
      qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "chat" && q.queryKey[1] === "messages" });
    },
  });

  return { createOffer, acceptOffer, rejectOffer };
}
