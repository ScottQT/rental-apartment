"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { TenantDashboard } from "@/modules/dashboard/components/TenantDashboard";
import { LandlordDashboard } from "@/modules/dashboard/components/LandlordDashboard";

export default function DashboardPage() {
  const t = useTranslations("Dashboard");
  const { role } = useCurrentUser();

  return (
    <WorkspaceLayout title={t("title")}>
      {role === "tenant" ? <TenantDashboard /> : role === "landlord" ? <LandlordDashboard /> : null}
    </WorkspaceLayout>
  );
}
