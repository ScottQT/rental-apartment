"use client";

import { useTenantHome } from "@/modules/me/hooks";
import { useCurrentUser } from "./use-current-user";

/**
 * Aggregates dashboard-related queries by workspace role.
 * Landlord views still compose domain hooks (tree, tenants) in-page;
 * this hook provides the tenant slice and role for switching UIs.
 */
export function useDashboardData() {
  const { user, role } = useCurrentUser();
  const tenantHome = useTenantHome(role === "tenant");

  return {
    user,
    role,
    tenantHome,
    isTenant: role === "tenant",
    isLandlord: role === "landlord",
  };
}
