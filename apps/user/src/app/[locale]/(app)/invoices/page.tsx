"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useTenantHome } from "@/modules/me/hooks";
import { EmptyState } from "@/components/mobile/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function formatMoney(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);
}

export default function InvoicesPage() {
  const t = useTranslations("InvoicePage");
  const router = useRouter();
  const { role } = useCurrentUser();
  const tenantQ = useTenantHome(role === "tenant");

  if (!role) {
    return (
      <WorkspaceLayout title={t("title")}>
        <Skeleton className="h-40 rounded-2xl" />
      </WorkspaceLayout>
    );
  }

  if (role === "landlord") {
    return (
      <WorkspaceLayout title={t("title")}>
        <EmptyState
          icon={FileText}
          title={t("emptyTitle")}
          description={t("emptyDesc")}
          action={
            <Button className="w-full" variant="primary" type="button" onClick={() => router.push("/dashboard")}>
              {t("ctaBack")}
            </Button>
          }
        />
      </WorkspaceLayout>
    );
  }

  if (tenantQ.isLoading) {
    return (
      <WorkspaceLayout title={t("title")}>
        <Skeleton className="h-40 rounded-2xl" />
      </WorkspaceLayout>
    );
  }

  if (tenantQ.isError) {
    return (
      <WorkspaceLayout title={t("title")}>
        <p className="text-sm text-red-600">{tenantQ.error.message}</p>
      </WorkspaceLayout>
    );
  }

  const list = tenantQ.data?.recentInvoices ?? [];

  return (
    <WorkspaceLayout title={t("title")}>
      {list.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t("tenantEmptyTitle")}
          description={t("tenantEmptyDesc")}
          action={
            <Button className="w-full" variant="primary" type="button" onClick={() => router.push("/dashboard")}>
              {t("ctaDashboard")}
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {list.map((inv) => {
            const paid = inv.status === "paid";
            return (
              <li
                key={inv.id}
                className="flex flex-col gap-2 rounded-2xl border border-border bg-card/90 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted-bg text-primary">
                    <FileText size={22} />
                  </span>
                  <div>
                    <div className="text-xs text-muted">
                      {t("period", { month: inv.month, year: inv.year })}
                    </div>
                    <div className="text-lg font-semibold text-foreground">{formatMoney(inv.totalAmount)}</div>
                  </div>
                </div>
                <Badge tone={paid ? "success" : "warning"}>{paid ? t("paid") : t("unpaid")}</Badge>
              </li>
            );
          })}
        </ul>
      )}
    </WorkspaceLayout>
  );
}
