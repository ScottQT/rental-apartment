"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import { useContract, useContractDocument } from "@/hooks/use-contract";
import { usePayment } from "@/hooks/use-payment";
import { useCurrentUser } from "@/hooks/use-current-user";
import { ContractViewer } from "@/components/contract/contract-viewer";
import { Button } from "@/components/ui/button";
import {
  buildRoomAddressLine,
  formatDateVi,
  formatVnd,
  resolveContractPlaceholders,
} from "@/lib/contract-placeholders";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContractViewPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : "";
  const t = useTranslations("Contract");
  const { user, role } = useCurrentUser();
  const q = useContractDocument(id || null);
  const contracts = useContract();
  const payments = usePayment();

  const doc = q.data;

  const displayHtml = doc
    ? resolveContractPlaceholders(doc.content, {
        landlord_name: doc.landlord_name ?? "—",
        tenant_name: doc.tenant?.email ?? doc.tenant?.phone ?? "—",
        tenant_id_number: "…………",
        room_address: buildRoomAddressLine(doc),
        room_name: `${doc.room.property.name} · ${doc.room.name}`,
        price: formatVnd(doc.room.base_price),
        deposit: formatVnd(doc.deposit_amount ?? 0),
        start_date: formatDateVi(doc.start_date),
        end_date: formatDateVi(doc.end_date),
        rent_due_day: "05",
      })
    : null;

  const isTenant = role === "tenant";
  const sent = doc?.status === "sent";
  const showActions = isTenant && sent;
  const showPay =
    isTenant &&
    doc?.status === "accepted" &&
    (doc.deposit_amount ?? 0) > 0 &&
    !doc.deposit_paid;

  return (
    <WorkspaceLayout title={t("viewTitle")}>
      {!user ? (
        <p className="text-sm text-muted">{t("loginToView")}</p>
      ) : q.isLoading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : q.error || !doc ? (
        <p className="text-sm text-destructive">{(q.error as Error)?.message ?? "Not found"}</p>
      ) : (
        <div className="space-y-4 pb-28">
          <ContractViewer
            html={displayHtml}
            fileUrl={doc.file_url}
            pdfFilename={`hop-dong-${doc.id.slice(0, 8)}.pdf`}
          />
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-end gap-2">
              {showActions ? (
                <>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={contracts.rejectContract.isPending}
                    onClick={() =>
                      contracts.rejectContract.mutate(doc.id, {
                        onSuccess: () => toast.success(t("rejectOk")),
                        onError: (e: Error) => toast.error(e.message),
                      })
                    }
                  >
                    {t("reject")}
                  </Button>
                  <Button
                    type="button"
                    disabled={contracts.acceptContract.isPending}
                    onClick={() =>
                      contracts.acceptContract.mutate(doc.id, {
                        onSuccess: (res) => {
                          toast.success(t("accept"));
                          if (res?.requiresDepositPayment) toast.message(t("payDepositHint"));
                        },
                        onError: (e: Error) => toast.error(e.message),
                      })
                    }
                  >
                    {t("accept")}
                  </Button>
                </>
              ) : null}
              {showPay ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={payments.payDeposit.isPending}
                    onClick={() =>
                      payments.payDeposit.mutate(
                        { contractDocumentId: doc.id, method: "MOMO" },
                        {
                          onSuccess: (r) => toast.success(r.success ? t("paid") : "Failed"),
                          onError: (e: Error) => toast.error(e.message),
                        },
                      )
                    }
                  >
                    MoMo
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={payments.payDeposit.isPending}
                    onClick={() =>
                      payments.payDeposit.mutate(
                        { contractDocumentId: doc.id, method: "VNPAY" },
                        {
                          onSuccess: (r) => toast.success(r.success ? t("paid") : "Failed"),
                          onError: (e: Error) => toast.error(e.message),
                        },
                      )
                    }
                  >
                    VNPay
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={payments.payDeposit.isPending}
                    onClick={() =>
                      payments.payDeposit.mutate(
                        { contractDocumentId: doc.id, method: "BANK" },
                        {
                          onSuccess: (r) => toast.success(r.success ? t("paid") : "Failed"),
                          onError: (e: Error) => toast.error(e.message),
                        },
                      )
                    }
                  >
                    Bank
                  </Button>
                </div>
              ) : null}
              {doc.deposit_paid ? (
                <span className="text-sm text-muted">{t("paid")}</span>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
