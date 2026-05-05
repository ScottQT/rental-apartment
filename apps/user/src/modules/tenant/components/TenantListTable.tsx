"use client";

import { useTranslations } from "next-intl";
import { DataTable } from "@/components/common/data-table";
import type { TenantListItem } from "../types";
import { TenantListCards } from "./TenantListCards";

export function TenantListTable({
  data,
  onView,
}: {
  data: TenantListItem[];
  onView: (tenantId: string) => void;
}) {
  const t = useTranslations("Tenant");
  const tc = useTranslations("Common");

  return (
    <>
      <div className="hidden md:block">
        <DataTable
          rows={data}
          columns={[
            { key: "name", title: t("tableTenant"), render: (r) => r.name },
            { key: "room", title: t("tableRoom"), render: (r) => r.room?.room_number ?? "-" },
            { key: "status", title: t("tableStatus"), render: (r) => r.status },
            {
              key: "debt",
              title: t("tableDebt"),
              render: (r) => (
                <span className={r.debt ? "text-red-600 font-medium" : "text-green-600"}>
                  {r.debt ? tc("yes") : tc("no")}
                </span>
              ),
            },
            {
              key: "actions",
              title: t("tableActions"),
              render: (r) => (
                <button type="button" className="text-primary underline min-h-[44px] px-2" onClick={() => onView(r.id)}>
                  {tc("view")}
                </button>
              ),
            },
          ]}
        />
      </div>
      <div className="md:hidden">
        <TenantListCards data={data} onView={onView} />
      </div>
    </>
  );
}
