"use client";

import { useTranslations } from "next-intl";
import { Drawer } from "@/components/common/drawer";
import type { TenantDetail } from "../types";

export function TenantDetailDrawer({
  open,
  onClose,
  detail,
  loading,
  onRemoveContract,
}: {
  open: boolean;
  onClose: () => void;
  detail?: TenantDetail;
  loading?: boolean;
  onRemoveContract: (contractId: string) => void;
}) {
  const t = useTranslations("Tenant");
  const tc = useTranslations("Common");

  return (
    <Drawer open={open} onClose={onClose} title={t("drawerTitle")}>
      {loading ? (
        <div className="text-sm text-muted-foreground">{tc("loading")}</div>
      ) : !detail ? (
        <div className="text-sm text-muted-foreground">{t("noData")}</div>
      ) : (
        <div className="space-y-3">
          <div className="text-sm">
            <span className="font-medium">{t("id")}:</span> {detail.id}
          </div>
          <div className="text-sm">
            <span className="font-medium">{t("status")}:</span> {detail.status}
          </div>
          <div className="text-sm">
            <span className="font-medium">{t("current")}:</span> {detail.current_state}
          </div>
          <div className="space-y-2">
            <div className="font-medium text-sm">{t("contracts")}</div>
            {(detail.contracts as Array<{ id?: string; status?: string }>).map((c, i) => (
              <div key={c.id ?? i} className="rounded border p-2">
                <div className="text-xs">
                  #{c.id} - {c.status}
                </div>
                {c.id && c.status === "ACTIVE" && (
                  <button
                    type="button"
                    className="mt-2 text-xs underline text-red-600"
                    onClick={() => onRemoveContract(c.id!)}
                  >
                    {t("endContract")}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </Drawer>
  );
}
