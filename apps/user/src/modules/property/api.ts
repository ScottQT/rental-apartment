import { apiClient } from "@/services/api-client";
import { buildUserHeaders } from "@/services/auth-headers";

export type Property = { id: string; name: string; address: string };

export async function getLandlordProperties() {
  const res = await apiClient.get<{ data: Property[] }>("/api/v1/properties", {
    headers: buildUserHeaders(),
  });
  return res.data.data;
}

export async function createProperty(payload: { name: string; address: string }) {
  const res = await apiClient.post<{ data: Property }>("/api/v1/properties", payload, {
    headers: buildUserHeaders(),
  });
  return res.data.data;
}

