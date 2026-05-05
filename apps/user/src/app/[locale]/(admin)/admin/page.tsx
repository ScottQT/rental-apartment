"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { fetchAdminOverview } from "@/modules/admin/api";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-muted">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-foreground">{value}</div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const t = useTranslations("Admin");
  const q = useQuery({ queryKey: ["admin", "overview"], queryFn: fetchAdminOverview });

  if (q.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-48 rounded-lg" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (q.isError) {
    return <p className="text-sm text-red-600">{q.error instanceof Error ? q.error.message : "Error"}</p>;
  }

  const d = q.data!;
  const roleLines = Object.entries(d.users.byRole)
    .map(([r, n]) => `${r}: ${n}`)
    .join(" · ");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("dashboardTitle")}</h1>
        <p className="mt-1 text-sm text-muted">{t("dashboardSubtitle")}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("statUsers")} value={d.users.total} />
        <StatCard label={t("statProperties")} value={d.properties} />
        <StatCard label={t("statRooms")} value={d.rooms} />
        <StatCard label={t("statActiveContracts")} value={d.activeContracts} />
      </div>

      <div className="rounded-2xl border border-border bg-muted-bg/40 px-4 py-3 text-sm text-foreground">
        <span className="font-medium">{t("usersByRole")}</span>
        <span className="text-muted"> — {roleLines || "—"}</span>
      </div>
    </div>
  );
}
