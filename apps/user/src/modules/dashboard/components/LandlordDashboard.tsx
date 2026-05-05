"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Building2, DoorOpen, Wallet, Users, Ban } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTreeProperties, useTreeRooms } from "@/modules/property-tree/hooks";
import { useTenantList } from "@/modules/tenant/hooks";
import { useMonthlyRevenue } from "@/modules/dashboard/hooks";
import { ActivityFeed } from "@/modules/dashboard/components/ActivityFeed";
import type { RevenueChartPoint } from "@/modules/dashboard/components/RevenueBarChart";
import { cn } from "@/lib/utils";
import { TenantListCards } from "@/modules/tenant/components/TenantListCards";
import { Link, useRouter } from "@/i18n/navigation";

const OccupancyPie = dynamic(
  () => import("@/modules/dashboard/components/OccupancyPie").then((m) => m.OccupancyPie),
  { loading: () => <Skeleton className="h-64 w-full rounded-2xl" /> },
);

const RevenueBarChart = dynamic(
  () => import("@/modules/dashboard/components/RevenueBarChart").then((m) => m.RevenueBarChart),
  { loading: () => <Skeleton className="h-72 w-full rounded-2xl" /> },
);

function formatVnd(n: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);
}

function chartPointsFromApi(months: { month: string; revenue: number }[]): RevenueChartPoint[] {
  return months.map((row) => {
    const [y, m] = row.month.split("-");
    const label = m && y ? `${m}/${y.slice(2)}` : row.month;
    return { month: row.month, label, value: row.revenue };
  });
}

function StatCard({
  icon,
  label,
  value,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className="h-full"
    >
      <Card
        className={cn(
          "relative h-full overflow-hidden border-border/70 bg-card/90",
          "before:pointer-events-none before:absolute before:inset-0 before:rounded-2xl before:p-px before:opacity-0 before:transition-opacity",
          "hover:before:opacity-100 before:bg-gradient-to-br before:from-primary/40 before:to-accent/30 hover:shadow-lg",
        )}
      >
        <CardContent>
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-medium text-muted">{label}</div>
              {loading ? (
                <Skeleton className="mt-2 h-8 w-16" />
              ) : (
                <div className="mt-1 text-2xl font-bold tracking-tight text-foreground">{value}</div>
              )}
            </div>
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-primary shadow-inner">
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function LandlordDashboard() {
  const t = useTranslations("Dashboard");
  const tNav = useTranslations("Nav");
  const tTenant = useTranslations("Tenant");
  const tc = useTranslations("Common");
  const router = useRouter();
  const properties = useTreeProperties();
  const tenants = useTenantList({});
  const revenue = useMonthlyRevenue(true);
  const [selectedPropertyId, setSelectedPropertyId] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedPropertyId && properties.data?.[0]?.id) setSelectedPropertyId(properties.data[0].id);
  }, [properties.data, selectedPropertyId]);

  const rooms = useTreeRooms(selectedPropertyId ?? "");
  const totalRooms = (rooms.data?.rooms ?? []).length;
  const occupiedRooms = (rooms.data?.rooms ?? []).filter((r) => r.status === "occupied").length;
  const availableRooms = Math.max(0, totalRooms - occupiedRooms);
  const rate = totalRooms ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

  const revenueChartData = React.useMemo(() => {
    const series = revenue.data?.data ?? [];
    return chartPointsFromApi(series);
  }, [revenue.data?.data]);

  const revenueHeadline = revenue.data ? formatVnd(revenue.data.totalPaidRevenue) : "—";
  const g = revenue.data?.growthPercent;
  const growthDelta =
    g == null ? null : `${g > 0 ? "+" : ""}${g}%`;
  const growthSub =
    revenue.data && growthDelta != null ? t("revenueGrowthVsPrev", { delta: growthDelta }) : null;
  const unpaidSub = revenue.data
    ? t("revenueUnpaidLine", { amount: formatVnd(revenue.data.unpaidTotal) })
    : null;

  const previewTenants = (tenants.data ?? []).slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Building2 size={22} />}
          label={t("properties")}
          value={properties.data?.length ?? 0}
          loading={properties.isLoading}
        />
        <StatCard
          icon={<DoorOpen size={22} />}
          label={t("totalRooms")}
          value={totalRooms}
          loading={rooms.isLoading}
        />
        <StatCard
          icon={<Users size={22} />}
          label={t("totalTenants")}
          value={tenants.isError ? "—" : (tenants.data?.length ?? 0)}
          loading={tenants.isLoading}
        />
        <StatCard
          icon={<Wallet size={22} />}
          label={t("revenue")}
          value={
            revenue.isError ? (
              "—"
            ) : (
              <span className="flex flex-col items-start gap-0.5">
                <span>{revenueHeadline}</span>
                {growthSub ? (
                  <span className="text-xs font-normal text-muted">{growthSub}</span>
                ) : null}
                {unpaidSub ? <span className="text-xs font-normal text-muted">{unpaidSub}</span> : null}
              </span>
            )
          }
          loading={revenue.isLoading}
        />
      </div>

      <Link
        href="/landlord/non-renewal"
        className={cn(
          "flex items-center gap-3 rounded-2xl border border-border bg-card/90 px-4 py-3 text-sm font-medium text-foreground shadow-sm",
          "transition-all hover:bg-muted-bg hover:shadow-md lg:hidden",
        )}
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Ban size={20} />
        </span>
        <span>{tNav("nonRenewal")}</span>
      </Link>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 space-y-6">
          <Card className="border-border/70 bg-card/90">
            <CardHeader
              title={t("occupancy")}
              right={
                <select
                  className="rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground shadow-sm"
                  value={selectedPropertyId ?? ""}
                  onChange={(e) => setSelectedPropertyId(e.target.value)}
                >
                  {(properties.data ?? []).map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              }
            />
            <CardContent>
              <OccupancyPie occupied={occupiedRooms} available={availableRooms} />
              <div className="text-center text-xs text-muted">{t("occupancyRate", { rate })}</div>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/90">
            <CardHeader title={t("revenueByMonth")} />
            <CardContent>
              {revenue.isLoading ? (
                <Skeleton className="h-64 w-full rounded-2xl" />
              ) : revenue.isError ? (
                <p className="text-sm text-muted">{t("revenueLoadError")}</p>
              ) : (
                <RevenueBarChart data={revenueChartData} formatCurrency={formatVnd} />
              )}
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/90 md:block">
            <CardHeader title={t("tenantPreview")} />
            <CardContent>
              {tenants.isLoading ? (
                <div className="text-xs text-muted">{tc("loading")}</div>
              ) : previewTenants.length === 0 ? (
                <div className="text-sm text-muted">{tTenant("listEmpty")}</div>
              ) : (
                <TenantListCards data={previewTenants} onView={(id) => router.push(`/tenants?focus=${id}`)} />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <ActivityFeed />
        </div>
      </div>
    </motion.div>
  );
}
