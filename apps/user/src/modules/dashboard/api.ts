import { apiClient } from "@/services/api-client";

export type ActivityDto = {
  id: string;
  type: string;
  entity: string;
  entityId: string | null;
  description: string;
  metadata: unknown;
  createdAt: string;
};

/** Matches GET /api/v1/revenue/monthly — series in `data`, metrics alongside */
export type MonthlyRevenueResponse = {
  data: { month: string; revenue: number }[];
  totalPaidRevenue: number;
  unpaidTotal: number;
  growthPercent: number | null;
};

export async function fetchActivities(limit = 15) {
  const res = await apiClient.get<{ data: ActivityDto[] }>("/api/v1/activities", {
    params: { limit },
  });
  return res.data.data;
}

export async function fetchMonthlyRevenue() {
  const res = await apiClient.get<MonthlyRevenueResponse>("/api/v1/revenue/monthly");
  return res.data;
}
