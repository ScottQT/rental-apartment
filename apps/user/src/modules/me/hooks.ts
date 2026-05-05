"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchTenantHome } from "./api";

export function useTenantHome(enabled: boolean) {
  return useQuery({
    queryKey: ["me", "tenant-home"],
    queryFn: fetchTenantHome,
    enabled,
  });
}
