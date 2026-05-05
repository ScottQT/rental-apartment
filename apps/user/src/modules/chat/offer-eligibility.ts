import type { ChatMessage } from "./types";

/** Cho phép đề xuất giá khi chưa có hợp đồng tài liệu được chấp nhận (ký) — gửi nháp / đã gửi / từ chối vẫn được thương lượng. */
export function canTenantSuggestPrice(messages: ChatMessage[] | undefined): boolean {
  if (!messages?.length) return true;
  return !messages.some(
    (m) => m.type === "CONTRACT" && m.contract && m.contract.status === "accepted",
  );
}
