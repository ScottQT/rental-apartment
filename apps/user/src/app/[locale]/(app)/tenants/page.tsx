"use client";

import { useTranslations } from "next-intl";
import { RequireLandlord } from "@/components/auth/require-landlord";
import { TenantManagementView } from "@/modules/tenant/components/TenantManagementView";

export default function TenantsPage() {
  const t = useTranslations("Tenant");
  return (
    <RequireLandlord title={t("title")}>
      <TenantManagementView />
    </RequireLandlord>
  );
}

