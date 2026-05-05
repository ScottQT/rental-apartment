"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchActivities, fetchMonthlyRevenue } from "./api";

export function useActivities(limit = 15, enabled = true) {
  return useQuery({
    queryKey: ["activities", limit],
    queryFn: () => fetchActivities(limit),
    enabled,
    staleTime: 60_000,
  });
}

export function useMonthlyRevenue(enabled = true) {
  return useQuery({
    queryKey: ["revenue", "monthly"],
    queryFn: () => fetchMonthlyRevenue(),
    enabled,
    staleTime: 120_000,
  });
}

/** Alias for prompt naming */
export const useActivity = useActivities;
/** Alias for prompt naming */
export const useRevenue = useMonthlyRevenue;
