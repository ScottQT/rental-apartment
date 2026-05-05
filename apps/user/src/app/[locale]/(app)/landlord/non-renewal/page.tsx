"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useNonRenewalInbox, useRespondNonRenewalRequest } from "@/modules/non-renewal/hooks";
import type { NonRenewalInboxRow } from "@/modules/non-renewal/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function formatWhen(iso: string) {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function InboxRow({
  row,
  onRespond,
  busyId,
}: {
  row: NonRenewalInboxRow;
  onRespond: (id: string, agreed: boolean, landlordNote: string) => void;
  busyId: string | null;
}) {
  const t = useTranslations("NonRenewalInbox");
  const [note, setNote] = React.useState("");
  const pending = row.status === "pending";
  const busy = busyId === row.id;

  return (
    <div className="rounded-xl border border-border bg-muted-bg/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="font-medium text-foreground">{row.roomLabel}</div>
          <div className="text-sm text-muted">
            {t("tenant")}: {row.tenantLabel}
          </div>
          <div className="text-xs text-muted">{formatWhen(row.createdAt)}</div>
          {row.tenantMessage ? (
            <p className="mt-2 text-sm text-foreground">
              <span className="text-muted">{t("tenantMessage")}: </span>
              {row.tenantMessage}
            </p>
          ) : null}
        </div>
        <Badge
          tone={
            row.status === "pending" ? "warning" : row.status === "approved" ? "success" : "neutral"
          }
          className="shrink-0 capitalize"
        >
          {row.status === "pending"
            ? t("statusPending")
            : row.status === "approved"
              ? t("statusApproved")
              : t("statusRejected")}
        </Badge>
      </div>

      {!pending && row.landlordNote ? (
        <p className="mt-3 text-sm text-foreground">
          <span className="text-muted">{t("yourNote")}: </span>
          {row.landlordNote}
        </p>
      ) : null}

      {pending ? (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          <label className="block text-xs font-medium text-muted">{t("noteLabel")}</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder={t("notePlaceholder")}
            className={cn(
              "w-full rounded-xl border border-border bg-card px-3 py-3 text-sm text-foreground shadow-sm",
              "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40",
            )}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="primary"
              disabled={busy}
              onClick={() => onRespond(row.id, true, note)}
            >
              {t("agree")}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={() => onRespond(row.id, false, note)}
            >
              {t("decline")}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function LandlordNonRenewalPage() {
  const t = useTranslations("NonRenewalInbox");
  const { role } = useCurrentUser();
  const q = useNonRenewalInbox(role === "landlord");
  const respond = useRespondNonRenewalRequest();
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const handleRespond = (id: string, agreed: boolean, landlordNote: string) => {
    setBusyId(id);
    respond.mutate(
      { id, agreed, landlordNote },
      {
        onSettled: () => setBusyId(null),
        onSuccess: () => toast.success(agreed ? t("toastAgreed") : t("toastDeclined")),
      },
    );
  };

  return (
    <WorkspaceLayout title={t("pageTitle")}>
      <p className="text-sm text-muted">{t("pageSubtitle")}</p>

      {q.isLoading ? (
        <Skeleton className="mt-4 h-48 w-full rounded-2xl" />
      ) : q.isError ? (
        <p className="mt-4 text-sm text-red-600">{q.error.message}</p>
      ) : (
        <Card className="mt-4 border-border/80 bg-card/95">
          <CardHeader title={t("listTitle")} />
          <CardContent>
            {!q.data?.length ? (
              <p className="text-sm text-muted">{t("empty")}</p>
            ) : (
              <ul className="space-y-4">
                {q.data.map((row) => (
                  <li key={row.id}>
                    <InboxRow row={row} onRespond={handleRespond} busyId={busyId} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </WorkspaceLayout>
  );
}
