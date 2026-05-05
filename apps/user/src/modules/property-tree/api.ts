import { apiClient } from "@/services/api-client";
import { buildUserHeaders } from "@/services/auth-headers";

export type TreeProperty = { id: string; name: string; totalRooms: number };
export type TreeRoom = {
  id: string;
  room_number: string;
  status: string;
  tenant_count: number;
};
export type TreeTenant = { id: string; name: string; status: string; debt: boolean };

export async function getTreeProperties() {
  const res = await apiClient.get<{ data: TreeProperty[] }>("/api/v1/landlord/tree", {
    params: { level: "properties" },
    headers: buildUserHeaders(),
  });
  return res.data.data;
}

export async function getTreeRooms(propertyId: string) {
  const res = await apiClient.get<{ data: { id: string; name: string; rooms: TreeRoom[] } }>(
    "/api/v1/landlord/tree",
    {
      params: { level: "rooms", propertyId },
      headers: buildUserHeaders(),
    },
  );
  return res.data.data;
}

export async function getTreeTenants(roomId: string) {
  const res = await apiClient.get<{
    data: { id: string; room_number: string; status: string; tenants: TreeTenant[] };
  }>("/api/v1/landlord/tree", {
    params: { level: "tenants", roomId },
    headers: buildUserHeaders(),
  });
  return res.data.data;
}

