"use client";

import React from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { PropertyTree } from "@/components/feature/property-tree/PropertyTree";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import {
  useAssignTenant,
  useRemoveTenant,
  useTenantDetail,
  useTenantList,
} from "@/modules/tenant/hooks";
import { AssignTenantModal } from "./AssignTenantModal";
import { TenantDetailDrawer } from "./TenantDetailDrawer";
import { TenantFilterBar } from "./TenantFilterBar";
import { TenantListTable } from "./TenantListTable";
import type { TenantListFilter } from "../types";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function TenantManagementView() {
  const t = useTranslations("Tenant");
  const tc = useTranslations("Common");
  const [filter, setFilter] = React.useState<TenantListFilter>({});
  const debouncedFilter = useDebouncedValue(filter, 300);

  const tenantList = useTenantList(debouncedFilter);

  const [selectedTenantId, setSelectedTenantId] = React.useState<string>("");
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [assignOpen, setAssignOpen] = React.useState(false);

  const tenantDetail = useTenantDetail(selectedTenantId);
  const assignTenant = useAssignTenant();
  const removeTenant = useRemoveTenant();

  return (
    <>
      <WorkspaceLayout
        title={t("title")}
        right={
          <Button size="sm" onClick={() => setAssignOpen(true)}>
            {t("assignTenant")}
          </Button>
        }
      >
        <div className="space-y-4">
          <Card>
            <CardHeader title={t("tenantList")} />
            <CardContent>
              <div className="space-y-3">
                <TenantFilterBar value={filter} onChange={setFilter} />
                <TenantListTable
                  data={tenantList.data ?? []}
                  onView={(id) => {
                    setSelectedTenantId(id);
                    setDrawerOpen(true);
                  }}
                />
                {tenantList.isLoading && <div className="text-xs text-slate-500">{tc("loading")}</div>}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <Card>
              <CardHeader title={t("propertyTree")} />
              <CardContent>
                <PropertyTree
                  onTenantClick={(id) => {
                    setSelectedTenantId(id);
                    setDrawerOpen(true);
                  }}
                />
                <div className="mt-3 text-xs text-slate-500">{t("devNote")}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title={t("tenantDetail")} />
              <CardContent>
                {!selectedTenantId ? (
                  <div className="text-sm text-slate-500">{t("selectTenant")}</div>
                ) : tenantDetail.isLoading ? (
                  <div className="text-sm text-slate-500">{t("loadingTenant")}</div>
                ) : tenantDetail.data ? (
                  <pre className="max-h-64 overflow-auto rounded-xl border border-border bg-muted-bg/50 p-3 text-xs text-foreground md:max-h-96">
                    {JSON.stringify(tenantDetail.data, null, 2)}
                  </pre>
                ) : (
                  <div className="text-sm text-red-600">
                    {tenantDetail.error?.message ?? tc("error")}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </WorkspaceLayout>

      <TenantDetailDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        detail={tenantDetail.data}
        loading={tenantDetail.isLoading}
        onRemoveContract={(contractId) =>
          removeTenant.mutate(
            { contractId, tenantId: selectedTenantId },
            {
              onSuccess: () => toast.success(t("contractEnded")),
              onError: (e) => toast.error(e.message),
            },
          )
        }
      />

      <AssignTenantModal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        loading={assignTenant.isPending}
        onSubmit={(payload) =>
          assignTenant.mutate(payload, {
            onSuccess: () => {
              toast.success(t("tenantAssigned"));
              setAssignOpen(false);
            },
            onError: (e) => toast.error(e.message),
          })
        }
      />
    </>
  );
}
