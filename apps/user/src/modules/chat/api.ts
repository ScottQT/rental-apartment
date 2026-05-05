import { apiClient } from "@/services/api-client";
import type { ChatMessage, ConversationRow } from "./types";

export async function fetchConversations() {
  const res = await apiClient.get<{ data: ConversationRow[] }>("/api/v1/chat/conversations");
  return res.data.data;
}

export async function createConversation(payload: { roomId: string; tenantId?: string }) {
  const res = await apiClient.post<{ data: { id: string } }>("/api/v1/chat/conversations", payload);
  return res.data.data;
}

export async function fetchMessages(conversationId: string, limit = 50, before?: string) {
  const res = await apiClient.get<{ data: ChatMessage[] }>(`/api/v1/chat/conversations/${conversationId}/messages`, {
    params: { limit, before },
  });
  return res.data.data;
}

export async function postMessage(
  conversationId: string,
  payload: { type: "TEXT" | "IMAGE"; body?: string; image_url?: string; client_id?: string },
) {
  const res = await apiClient.post<{ data: ChatMessage }>(
    `/api/v1/chat/conversations/${conversationId}/messages`,
    payload,
  );
  return res.data.data;
}

export async function markRead(conversationId: string) {
  await apiClient.post(`/api/v1/chat/conversations/${conversationId}/read`);
}

export async function createOffer(conversationId: string, price: number, deposit: number) {
  const res = await apiClient.post<{
    data: { message: ChatMessage; offer: ChatMessage["offer"] };
  }>("/api/v1/offers", {
    conversationId,
    price,
    deposit,
  });
  return res.data.data;
}

export async function acceptOffer(offerId: string) {
  const res = await apiClient.post<{
    data: {
      offerId: string;
      status: string;
      leaseContractId: string;
      requiresDepositPayment: boolean;
    };
  }>(`/api/v1/offers/${offerId}/accept`);
  return res.data.data;
}

export async function rejectOffer(offerId: string) {
  await apiClient.post(`/api/v1/offers/${offerId}/reject`);
}
