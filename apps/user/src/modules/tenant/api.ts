import { apiClient } from "@/services/api-client";
import { buildUserHeaders } from "@/services/auth-headers";
import type { AssignTenantPayload, TenantDetail, TenantListFilter, TenantListItem } from "./types";

export async function getTenantList(filter?: TenantListFilter) {
  const res = await apiClient.get<{ data: TenantListItem[] }>("/api/v1/tenants", {
    params: {
      propertyId: filter?.propertyId,
      roomId: filter?.roomId,
      status: filter?.status,
      debt: typeof filter?.debt === "boolean" ? String(filter.debt) : undefined,
    },
    headers: buildUserHeaders(),
  });
  return res.data.data;
}

export async function getTenantDetail(id: string) {
  const res = await apiClient.get<{ data: TenantDetail }>(`/api/v1/tenants/${id}`, { headers: buildUserHeaders() });
  return res.data.data;
}

export async function assignTenant(payload: AssignTenantPayload) {
  const res = await apiClient.post<{ data: { id: string } }>(
    "/api/v1/contracts",
    payload,
    { headers: buildUserHeaders() },
  );
  return res.data.data;
}

export async function removeTenant(contractId: string) {
  const res = await apiClient.post<{ data: { id: string; status: string } }>(
    `/api/v1/contracts/${contractId}/end`,
    {},
    { headers: buildUserHeaders() },
  );
  return res.data.data;
}

