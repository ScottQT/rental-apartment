"use client";

import React from "react";
import { motion } from "framer-motion";
import { Home, Phone, User, FileText, CreditCard } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { useTenantHome } from "@/modules/me/hooks";
import { useCreateNonRenewalRequest } from "@/modules/non-renewal/hooks";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/mobile/empty-state";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Link } from "@/i18n/navigation";
import { ActivityFeed } from "@/modules/dashboard/components/ActivityFeed";
import { Button } from "@/components/ui/button";

function formatMoney(n: number) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);
}

export function TenantDashboard() {
  const t = useTranslations("TenantDashboard");
  const q = useTenantHome(true);
  const createReq = useCreateNonRenewalRequest();
  const [nonRenewalMsg, setNonRenewalMsg] = React.useState("");

  if (q.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    );
  }

  if (q.isError) {
    return (
      <EmptyState title={t("errorTitle")} description={q.error.message} icon={Home} />
    );
  }

  const d = q.data;
  if (!d?.contract || !d.room) {
    return (
      <EmptyState
        icon={Home}
        title={t("noRentalTitle")}
        description={t("noRentalDesc")}
        action={
          <Link
            href="/rooms"
            className={cn(
              "inline-flex min-h-12 w-full max-w-xs items-center justify-center rounded-xl px-4 text-base font-medium",
              "btn-gradient-primary text-primary-foreground shadow-lg",
            )}
          >
            {t("browseRooms")}
          </Link>
        }
      />
    );
  }

  const inv = d.latestInvoice;
  const paid = inv?.status === "paid";
  const nr = d.nonRenewalRequest;
  const nrPending = nr?.status === "pending";
  const contractId = d.contract.id;

  const submitNonRenewal = () => {
    createReq.mutate(
      { contractId, tenantMessage: nonRenewalMsg.trim() || undefined },
      {
        onSuccess: () => {
          toast.success(t("nonRenewalSent"));
          setNonRenewalMsg("");
        },
      },
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <Card className="border-border/80 bg-card/95">
        <CardHeader title={t("myRoom")} />
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-lg font-semibold text-foreground">{d.room.propertyName}</div>
                <div className="text-muted">{d.room.address}</div>
              </div>
              <Badge tone="neutral" className="shrink-0 capitalize dark:bg-muted dark:text-foreground">
                {d.room.status}
              </Badge>
            </div>
            <div className="rounded-xl bg-muted-bg/50 px-3 py-2">
              <span className="text-muted">{t("roomLabel")}</span>{" "}
              <span className="font-medium text-foreground">{d.room.name}</span>
              <span className="mx-2 text-muted">·</span>
              <span className="text-muted">
                {formatMoney(d.room.basePrice)} {t("perMonth")}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/95">
        <CardHeader title={t("landlordTitle")} />
        <CardContent>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-primary">
                <User size={22} />
              </span>
              <div>
                <div className="font-medium text-foreground">{d.landlord?.name || t("landlordFallback")}</div>
                {d.landlord?.phone && (
                  <a
                    href={`tel:${d.landlord.phone}`}
                    className="mt-1 flex items-center gap-1.5 text-sm text-primary"
                  >
                    <Phone size={16} />
                    {d.landlord.phone}
                  </a>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/80 bg-card/95">
        <CardHeader
          title={t("nonRenewalTitle")}
          right={
            nr ? (
              <Badge
                tone={
                  nrPending ? "warning" : nr.status === "approved" ? "success" : "neutral"
                }
                className="shrink-0 capitalize"
              >
                {nrPending
                  ? t("nonRenewalStatusPending")
                  : nr.status === "approved"
                    ? t("nonRenewalStatusApproved")
                    : t("nonRenewalStatusRejected")}
              </Badge>
            ) : null
          }
        />
        <CardContent className="space-y-4">
          <p className="text-sm text-muted">{t("nonRenewalDesc")}</p>

          {nr ? (
            <div className="space-y-2 rounded-xl bg-muted-bg/50 px-3 py-2 text-sm">
              {nr.tenantMessage ? (
                <p>
                  <span className="text-muted">{t("nonRenewalYourMessage")}</span> {nr.tenantMessage}
                </p>
              ) : null}
              {!nrPending && nr.landlordNote ? (
                <p>
                  <span className="text-muted">{t("nonRenewalLandlordNote")}</span> {nr.landlordNote}
                </p>
              ) : null}
              {!nrPending && !nr.landlordNote ? (
                <p className="text-muted">{t("nonRenewalNoNote")}</p>
              ) : null}
            </div>
          ) : null}

          {nrPending ? (
            <p className="text-sm text-foreground">{t("nonRenewalWaiting")}</p>
          ) : (
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted" htmlFor="non-renewal-msg">
                {t("nonRenewalMessageLabel")}
              </label>
              <textarea
                id="non-renewal-msg"
                value={nonRenewalMsg}
                onChange={(e) => setNonRenewalMsg(e.target.value)}
                rows={3}
                placeholder={t("nonRenewalMessagePlaceholder")}
                className={cn(
                  "w-full rounded-xl border border-border bg-card px-3 py-3 text-sm text-foreground shadow-sm",
                  "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40",
                )}
              />
              <Button
                type="button"
                variant="primary"
                className="w-full sm:w-auto"
                disabled={createReq.isPending}
                onClick={submitNonRenewal}
              >
                {nr ? t("nonRenewalSubmitAgain") : t("nonRenewalSubmit")}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <ActivityFeed />

      <Card className="border-border/80 bg-card/95">
        <CardHeader
          title={t("latestInvoice")}
          right={
            inv ? (
              <Badge tone={paid ? "success" : "warning"}>{paid ? t("statusPaid") : t("statusUnpaid")}</Badge>
            ) : null
          }
        />
        <CardContent>
          {!inv ? (
            <p className="text-sm text-muted">{t("noInvoiceYet")}</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-primary">
                  <FileText size={22} />
                </span>
                <div>
                  <div className="text-xs text-muted">
                    {t("invoicePeriod", { month: inv.month, year: inv.year })}
                  </div>
                  <div className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <CreditCard size={18} className="text-muted" />
                    {formatMoney(inv.totalAmount)}
                  </div>
                </div>
              </div>
              <Link
                href="/invoices"
                className={cn(
                  "inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-border bg-muted-bg px-4 text-sm font-medium text-foreground",
                  "hover:bg-card hover:shadow-md sm:w-auto",
                )}
              >
                {t("seeInvoices")}
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
