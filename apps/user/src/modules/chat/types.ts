export type ChatOffer = {
  id: string;
  price: number;
  deposit: number;
  status: "pending" | "accepted" | "rejected";
  senderId: string;
  /** Hợp đồng thuê sau khi chủ chấp nhận đề xuất giá */
  leaseContractId?: string | null;
  /** Cần thanh toán cọc (lease) qua payments/deposit */
  requiresDepositPayment?: boolean;
};

export type ChatContractSummary = {
  id: string;
  status: string;
  depositAmount: number;
  depositPaid: boolean;
  preview: string;
  hasFile: boolean;
};

export type ChatMessage = {
  id: string;
  conversationId: string;
  senderId: string;
  type: "TEXT" | "IMAGE" | "OFFER" | "CONTRACT" | string;
  body: string | null;
  imageUrl: string | null;
  offerId: string | null;
  contractDocumentId?: string | null;
  clientId: string | null;
  createdAt: string;
  offer: ChatOffer | null;
  contract?: ChatContractSummary | null;
};

export type ConversationRow = {
  id: string;
  room: {
    id: string;
    name: string;
    property: { id: string; name: string };
  };
  peer: { id: string; label: string };
  lastMessage: {
    id: string;
    preview: string;
    createdAt: string;
    senderId: string;
  } | null;
  unread: number;
};
