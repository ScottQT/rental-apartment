"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useContractDocumentsList } from "@/hooks/use-contract";
import { ContractList } from "@/components/contract/contract-list";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function LandlordContractsPage() {
  const t = useTranslations("Contract");
  const q = useContractDocumentsList();

  return (
    <WorkspaceLayout title={t("listTitle")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{t("listTitle")}</p>
        <Link
          href="/landlord/contracts/new"
          className={cn(
            "inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-muted-bg px-4 text-sm font-medium text-foreground",
            "hover:bg-card hover:shadow-md md:h-10 md:min-h-0",
          )}
        >
          {t("newTitle")}
        </Link>
      </div>
      {q.isLoading ? <Skeleton className="h-40 w-full rounded-2xl" /> : <ContractList items={q.data ?? []} />}
    </WorkspaceLayout>
  );
}
