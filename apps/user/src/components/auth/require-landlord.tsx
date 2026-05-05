"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { Skeleton } from "@/components/ui/skeleton";

export function RequireLandlord({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  const { role } = useCurrentUser();
  const router = useRouter();
  const t = useTranslations("WorkspaceGuard");

  React.useEffect(() => {
    if (role === "tenant") router.replace("/dashboard");
  }, [role, router]);

  if (!role) {
    return (
      <WorkspaceLayout title={title}>
        <Skeleton className="h-40 rounded-2xl" />
      </WorkspaceLayout>
    );
  }

  if (role === "tenant") {
    return (
      <WorkspaceLayout title={title}>
        <p className="text-sm text-muted">{t("redirecting")}</p>
      </WorkspaceLayout>
    );
  }

  return <>{children}</>;
}
