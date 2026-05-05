"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { ContractDocumentRow } from "@/modules/contract/types";
import { cn } from "@/lib/utils";

export function ContractList({
  items,
  className,
}: {
  items: ContractDocumentRow[];
  className?: string;
}) {
  const t = useTranslations("Contract");

  if (!items.length) {
    return <p className="text-sm text-muted">{t("listEmpty")}</p>;
  }

  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((row) => (
        <li key={row.id}>
          <Link
            href={row.status === "draft" ? `/landlord/contracts/new?editId=${row.id}` : `/contracts/${row.id}`}
            className="flex flex-col rounded-xl border border-border bg-card px-4 py-3 transition-colors hover:bg-muted-bg/60"
          >
            <span className="font-medium text-foreground">
              {row.room.property.name} · {row.room.name}
            </span>
            <span className="text-xs text-muted">
              {row.tenant.email ?? row.tenant.phone ?? row.tenant.id} · {row.status}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
