import { apiClient } from "@/services/api-client";

export type TenantHomeInvoice = {
  id: string;
  status: string;
  totalAmount: number;
  month: number;
  year: number;
  dueDate: string | null;
  createdAt: string;
};

export type TenantHomeNonRenewal = {
  id: string;
  tenantMessage: string | null;
  status: string;
  landlordNote: string | null;
  respondedAt: string | null;
  createdAt: string;
};

export type TenantHomeResponse = {
  data: {
    contract: {
      id: string;
      status: string;
      startDate: string;
      endDate: string;
    } | null;
    room: {
      id: string;
      name: string;
      basePrice: number;
      status: string;
      propertyName: string;
      address: string;
    } | null;
    landlord: {
      name: string;
      email: string | null;
      phone: string | null;
    } | null;
    recentInvoices: TenantHomeInvoice[];
    latestInvoice: TenantHomeInvoice | null;
    nonRenewalRequest: TenantHomeNonRenewal | null;
  };
};

export async function fetchTenantHome() {
  const res = await apiClient.get<TenantHomeResponse>("/api/v1/me/tenant-home");
  return res.data.data;
}

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
};

export async function fetchNotifications() {
  const res = await apiClient.get<{ data: NotificationRow[] }>("/api/v1/me/notifications");
  return res.data.data;
}
