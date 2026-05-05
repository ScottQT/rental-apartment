import { apiClient } from "@/services/api-client";

export type NonRenewalRow = {
  id: string;
  contractId: string;
  tenantMessage: string | null;
  status: string;
  landlordNote: string | null;
  respondedAt: string | null;
  createdAt: string;
};

export type NonRenewalInboxRow = NonRenewalRow & {
  roomLabel: string;
  tenantLabel: string;
};

export async function createNonRenewalRequest(contractId: string, tenantMessage?: string) {
  const res = await apiClient.post<{ data: NonRenewalRow }>("/api/v1/non-renewal-requests/submit", {
    contractId,
    tenantMessage: tenantMessage?.trim() || undefined,
  });
  return res.data.data;
}

export async function fetchNonRenewalInbox() {
  const res = await apiClient.get<{ data: NonRenewalInboxRow[] }>("/api/v1/non-renewal-requests/inbox");
  return res.data.data;
}

export async function respondNonRenewalRequest(id: string, agreed: boolean, landlordNote?: string) {
  const res = await apiClient.post<{ data: NonRenewalRow }>(`/api/v1/non-renewal-requests/${id}/respond`, {
    agreed,
    landlordNote: landlordNote?.trim() || undefined,
  });
  return res.data.data;
}
