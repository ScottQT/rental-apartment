import { apiClient } from "@/services/api-client";
import type { ContractDocumentDetail, ContractDocumentRow, ContractTemplateDetail, ContractTemplateRow } from "./types";

export async function fetchContractTemplates() {
  const res = await apiClient.get<{ data: ContractTemplateRow[] }>("/api/v1/contract-documents/templates");
  return res.data.data;
}

export async function fetchContractTemplate(id: string) {
  const res = await apiClient.get<{ data: ContractTemplateDetail }>(`/api/v1/contract-documents/templates/${id}`);
  return res.data.data;
}

export async function fetchContractDocuments() {
  const res = await apiClient.get<{ data: ContractDocumentRow[] }>("/api/v1/contract-documents");
  return res.data.data;
}

export async function fetchContractDocument(id: string) {
  const res = await apiClient.get<{ data: ContractDocumentDetail }>(`/api/v1/contract-documents/${id}`);
  return res.data.data;
}

export async function createContractDocument(payload: {
  roomId: string;
  tenantId: string;
  templateId?: string;
  content?: string;
  fileUrl?: string;
  depositAmount?: number;
  startDate?: string;
  endDate?: string;
}) {
  const res = await apiClient.post<{ data: { id: string } }>("/api/v1/contract-documents", payload);
  return res.data.data;
}

export async function updateContractDocument(
  id: string,
  payload: {
    content?: string;
    fileUrl?: string;
    depositAmount?: number;
    startDate?: string;
    endDate?: string;
  },
) {
  const res = await apiClient.patch<{ data: unknown }>(`/api/v1/contract-documents/${id}`, payload);
  return res.data.data;
}

export async function sendContractDocument(id: string, conversationId: string) {
  const res = await apiClient.post<{ data: { documentId: string } }>(`/api/v1/contract-documents/${id}/send`, {
    conversationId,
  });
  return res.data.data;
}

export async function acceptContractDocument(id: string) {
  const res = await apiClient.post<{
    data: { documentId: string; leaseContractId: string; requiresDepositPayment: boolean };
  }>(`/api/v1/contract-documents/${id}/accept`);
  return res.data.data;
}

export async function rejectContractDocument(id: string) {
  const res = await apiClient.post<{ data: { documentId: string; status: string } }>(
    `/api/v1/contract-documents/${id}/reject`,
  );
  return res.data.data;
}

export async function uploadContractPdf(file: File) {
  const form = new FormData();
  form.append("file", file);
  const res = await apiClient.post<{ data: { url: string } }>("/api/v1/upload/contract-pdf", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data.data.url;
}

export async function payDeposit(payload: {
  contractDocumentId?: string;
  leaseContractId?: string;
  method: "MOMO" | "VNPAY" | "BANK";
}) {
  const res = await apiClient.post<{
    data: {
      success: boolean;
      contractDocumentId: string | null;
      leaseContractId: string | null;
      amount: number;
      method: string;
    };
  }>("/api/v1/payments/deposit", payload);
  return res.data.data;
}
