"use client";

import React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useTreeProperties, useTreeRooms, useTreeTenants } from "@/modules/property-tree/hooks";
import { cn } from "@/lib/utils";

type Props = {
  onTenantClick: (tenantId: string) => void;
};

function StatusDot({ status }: { status: string }) {
  const color =
    status === "available"
      ? "bg-green-500"
      : status === "occupied"
        ? "bg-red-500"
        : status === "maintenance"
          ? "bg-yellow-500"
          : status === "reserved"
            ? "bg-blue-500"
            : "bg-gray-400";
  return <span className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", color)} />;
}

export function PropertyTree({ onTenantClick }: Props) {
  const t = useTranslations("PropertyTree");
  const [expandedPropertyId, setExpandedPropertyId] = React.useState<string | null>(null);
  const [expandedRoomId, setExpandedRoomId] = React.useState<string | null>(null);

  const properties = useTreeProperties();
  const rooms = useTreeRooms(expandedPropertyId ?? "");
  const tenants = useTreeTenants(expandedRoomId ?? "");

  React.useEffect(() => {
    if (properties.error) toast.error(properties.error.message);
  }, [properties.error]);
  React.useEffect(() => {
    if (rooms.error) toast.error(rooms.error.message);
  }, [rooms.error]);
  React.useEffect(() => {
    if (tenants.error) toast.error(tenants.error.message);
  }, [tenants.error]);

  return (
    <div className="space-y-3">
      {properties.isLoading ? (
        <div className="text-sm text-muted">{t("loadingProperties")}</div>
      ) : (
        <ul className="space-y-2">
          {(properties.data ?? []).map((p) => (
            <li key={p.id} className="rounded-2xl border border-border bg-card p-0 shadow-sm">
              <button
                type="button"
                className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left text-foreground active:bg-muted-bg"
                onClick={() => {
                  setExpandedRoomId(null);
                  setExpandedPropertyId((cur) => (cur === p.id ? null : p.id));
                }}
              >
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-muted">
                  {p.totalRooms} {t("rooms")}
                </div>
              </button>

              {expandedPropertyId === p.id && (
                <div className="space-y-2 border-t border-border px-3 pb-3 pt-2">
                  {rooms.isLoading ? (
                    <div className="text-sm text-muted">{t("loadingRooms")}</div>
                  ) : (
                    <ul className="space-y-2">
                      {(rooms.data?.rooms ?? []).map((r) => (
                        <li key={r.id} className="rounded-xl border border-border bg-muted-bg/50">
                          <button
                            type="button"
                            className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3 py-2 text-left active:bg-muted-bg"
                            onClick={() => setExpandedRoomId((cur) => (cur === r.id ? null : r.id))}
                          >
                            <div className="flex items-center gap-2">
                              <StatusDot status={r.status} />
                              <span className="font-medium text-foreground">{r.room_number}</span>
                            </div>
                            <div className="text-xs text-muted">
                              {r.tenant_count} {t("tenants")}
                            </div>
                          </button>

                          {expandedRoomId === r.id && (
                            <div className="space-y-1 border-t border-border px-2 py-2">
                              {tenants.isLoading ? (
                                <div className="text-sm text-muted">{t("loadingTenants")}</div>
                              ) : (
                                <ul className="space-y-1">
                                  {(tenants.data?.tenants ?? []).map((tenant) => (
                                    <li key={tenant.id}>
                                      <button
                                        type="button"
                                        className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-card"
                                        onClick={() => onTenantClick(tenant.id)}
                                      >
                                        <span>{tenant.name}</span>
                                        <span
                                          className={
                                            tenant.debt ? "text-xs font-medium text-red-600" : "text-xs text-muted"
                                          }
                                        >
                                          {tenant.debt ? t("debt") : tenant.status}
                                        </span>
                                      </button>
                                    </li>
                                  ))}
                                  {(tenants.data?.tenants ?? []).length === 0 && (
                                    <li className="text-sm text-muted">{t("noTenants")}</li>
                                  )}
                                </ul>
                              )}
                            </div>
                          )}
                        </li>
                      ))}
                      {(rooms.data?.rooms ?? []).length === 0 && (
                        <li className="text-sm text-muted">{t("noRooms")}</li>
                      )}
                    </ul>
                  )}
                </div>
              )}
            </li>
          ))}
          {(properties.data ?? []).length === 0 && <li className="text-sm text-muted">{t("noProperties")}</li>}
        </ul>
      )}
    </div>
  );
}
