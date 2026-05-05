import type { ChatMessage } from "./types";

export function mergeChatMessages(list: ChatMessage[], incoming: ChatMessage): ChatMessage[] {
  const idx = list.findIndex((m) => m.id === incoming.id);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = incoming;
    return next;
  }
  if (incoming.clientId) {
    const byClient = list.findIndex((m) => m.clientId === incoming.clientId);
    if (byClient >= 0) {
      const next = [...list];
      next[byClient] = incoming;
      return next;
    }
  }
  if (list.some((m) => m.id === incoming.id)) return list;
  return [...list, incoming].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}
