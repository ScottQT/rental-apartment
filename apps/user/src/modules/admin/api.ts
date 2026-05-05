import { apiClient } from "@/services/api-client";

export type AdminOverview = {
  users: { total: number; byRole: Record<string, number> };
  properties: number;
  rooms: number;
  activeContracts: number;
};

export async function fetchAdminOverview() {
  const res = await apiClient.get<{ data: AdminOverview }>("/api/v1/admin/overview");
  return res.data.data;
}

export type AdminUserRow = {
  id: string;
  email: string | null;
  phone: string | null;
  role: string;
  status: string;
  created_at: string;
};

export async function fetchAdminUsers(page = 1, limit = 20) {
  const res = await apiClient.get<{
    data: {
      items: AdminUserRow[];
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }>("/api/v1/admin/users", { params: { page, limit } });
  return res.data.data;
}
