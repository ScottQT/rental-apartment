"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { fetchAdminUsers } from "@/modules/admin/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { userRoleMessageKey } from "@/lib/user-role-label";

export default function AdminUsersPage() {
  const t = useTranslations("Admin");
  const tr = useTranslations("Role");
  const [page, setPage] = React.useState(1);
  const q = useQuery({ queryKey: ["admin", "users", page], queryFn: () => fetchAdminUsers(page, 20) });

  if (q.isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-9 w-40 rounded-lg" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  if (q.isError) {
    return <p className="text-sm text-red-600">{q.error instanceof Error ? q.error.message : "Error"}</p>;
  }

  const d = q.data!;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("usersTitle")}</h1>
        <p className="mt-1 text-sm text-muted">
          {t("usersCount", { total: d.total })}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted-bg/50 text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">{t("colEmail")}</th>
              <th className="px-4 py-3 font-medium">{t("colPhone")}</th>
              <th className="px-4 py-3 font-medium">{t("colRole")}</th>
              <th className="px-4 py-3 font-medium">{t("colStatus")}</th>
              <th className="px-4 py-3 font-medium">{t("colCreated")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {d.items.map((u) => (
              <tr key={u.id} className="hover:bg-muted-bg/30">
                <td className="px-4 py-3 font-mono text-xs">{u.email ?? "—"}</td>
                <td className="px-4 py-3">{u.phone ?? "—"}</td>
                <td className="px-4 py-3">{tr(userRoleMessageKey(u.role))}</td>
                <td className="px-4 py-3">{u.status}</td>
                <td className="px-4 py-3 text-muted">
                  {new Date(u.created_at).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="secondary" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          {t("prev")}
        </Button>
        <span className="text-sm text-muted">
          {t("pageOf", { page: d.page, totalPages: d.totalPages })}
        </span>
        <Button
          type="button"
          variant="secondary"
          disabled={page >= d.totalPages}
          onClick={() => setPage((p) => p + 1)}
        >
          {t("next")}
        </Button>
      </div>
    </div>
  );
}
