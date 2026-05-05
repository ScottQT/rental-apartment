"use client";

import React from "react";
import { useTranslations } from "next-intl";
import type { TenantListFilter } from "../types";
import { useTreeProperties, useTreeRooms } from "@/modules/property-tree/hooks";

export function TenantFilterBar({
  value,
  onChange,
}: {
  value: TenantListFilter;
  onChange: (next: TenantListFilter) => void;
}) {
  const t = useTranslations("Tenant");
  const tc = useTranslations("Common");
  const properties = useTreeProperties();
  const rooms = useTreeRooms(value.propertyId ?? "");

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="space-y-1">
        <div className="text-xs font-medium text-muted">{t("filterProperty")}</div>
        <select
          className="min-h-12 w-full rounded-xl border border-border bg-card p-3 text-base text-foreground md:min-h-10 md:p-2 md:text-sm"
          value={value.propertyId ?? ""}
          onChange={(e) =>
            onChange({ ...value, propertyId: e.target.value || undefined, roomId: undefined })
          }
        >
          <option value="">{tc("all")}</option>
          {(properties.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        <div className="text-xs font-medium text-muted">{t("filterRoom")}</div>
        <select
          className="min-h-12 w-full rounded-xl border border-border bg-card p-3 text-base text-foreground md:min-h-10 md:p-2 md:text-sm"
          value={value.roomId ?? ""}
          disabled={!value.propertyId}
          onChange={(e) => onChange({ ...value, roomId: e.target.value || undefined })}
        >
          <option value="">{tc("all")}</option>
          {(rooms.data?.rooms ?? []).map((r) => (
            <option key={r.id} value={r.id}>
              {r.room_number}
            </option>
          ))}
        </select>
      </label>

      <label className="space-y-1">
        <div className="text-xs font-medium text-muted">{t("filterStatus")}</div>
        <select
          className="min-h-12 w-full rounded-xl border border-border bg-card p-3 text-base text-foreground md:min-h-10 md:p-2 md:text-sm"
          value={value.status ?? ""}
          onChange={(e) =>
            onChange({
              ...value,
              status: (e.target.value as TenantListFilter["status"]) || undefined,
            })
          }
        >
          <option value="">{tc("all")}</option>
          <option value="active">{t("statusActive")}</option>
          <option value="inactive">{t("statusInactive")}</option>
          <option value="blocked">{t("statusBlocked")}</option>
        </select>
      </label>

      <label className="flex min-h-12 items-center gap-3 rounded-xl border border-border bg-card px-3 py-2">
        <input
          type="checkbox"
          className="h-5 w-5 rounded border-border"
          checked={value.debt ?? false}
          onChange={(e) => onChange({ ...value, debt: e.target.checked ? true : undefined })}
        />
        <span className="text-sm text-foreground">{t("debtOnly")}</span>
      </label>
    </div>
  );
}
