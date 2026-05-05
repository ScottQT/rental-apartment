"use client";

import React from "react";
import { useRouter } from "@/i18n/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useWorkspaceHeader } from "@/layouts/workspace-header-context";
import { DashboardChrome } from "@/layouts/dashboard-chrome";
import { Skeleton } from "@/components/ui/skeleton";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { role, isAdmin } = useCurrentUser();
  const header = useWorkspaceHeader();

  React.useLayoutEffect(() => {
    if (isAdmin) router.replace("/admin");
  }, [isAdmin, router]);

  if (isAdmin) {
    return null;
  }

  if (!role) {
    return (
      <div className="min-h-screen bg-background px-4 py-6">
        <Skeleton className="mx-auto h-10 max-w-md rounded-xl" />
        <div className="mx-auto mt-4 max-w-[1440px] space-y-3">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      </div>
    );
  }

  const variant = role === "tenant" ? "tenant" : "landlord";
  const h = header ?? { title: "" };

  return (
    <DashboardChrome
      variant={variant}
      title={h.title}
      right={h.right}
      showBack={h.showBack}
      onBack={h.onBack}
    >
      {children}
    </DashboardChrome>
  );
}
