"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { WorkspaceLayout } from "@/layouts/workspace-layout";
import {
  useContract,
  useContractDocument,
  useContractTemplate,
  useContractTemplates,
} from "@/hooks/use-contract";
import * as contractApi from "@/modules/contract/api";
import { ContractEditor } from "@/components/contract/contract-editor";
import { ContractPreview } from "@/components/contract/contract-preview";
import { ContractPdfToolbar } from "@/components/contract/contract-pdf-toolbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function LandlordContractNewPage() {
  const t = useTranslations("Contract");
  const sp = useSearchParams();
  const roomId = sp.get("roomId") ?? "";
  const tenantId = sp.get("tenantId") ?? "";
  const conversationId = sp.get("conversationId") ?? "";
  const editId = sp.get("editId") ?? "";

  const tplQ = useContractTemplates();
  const [templateId, setTemplateId] = React.useState<string>("");
  const tplDetail = useContractTemplate(templateId || null);
  const existing = useContractDocument(editId || null);

  const [content, setContent] = React.useState("<p></p>");
  const [deposit, setDeposit] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [fileUrl, setFileUrl] = React.useState<string | null>(null);
  const [documentId, setDocumentId] = React.useState<string | null>(editId || null);
  const [mode, setMode] = React.useState<"edit" | "preview">("edit");
  const [uploading, setUploading] = React.useState(false);
  const [sent, setSent] = React.useState(false);

  const contracts = useContract();

  React.useEffect(() => {
    setSent(false);
  }, [editId]);

  React.useEffect(() => {
    if (documentId) return;
    if (!tplDetail.data?.content) return;
    setContent(tplDetail.data.content);
  }, [tplDetail.data?.content, tplDetail.data?.id, documentId]);

  React.useEffect(() => {
    const d = existing.data;
    if (!d || d.status !== "draft") return;
    setContent(d.content ?? "<p></p>");
    setDeposit(String(d.deposit_amount ?? ""));
    setStartDate(d.start_date ? d.start_date.slice(0, 10) : "");
    setEndDate(d.end_date ? d.end_date.slice(0, 10) : "");
    setFileUrl(d.file_url);
    setDocumentId(d.id);
  }, [existing.data]);

  const missingChatContext = !roomId || !tenantId;
  const status = sent ? "sent" : (existing.data?.status ?? "draft");
  const canSend = Boolean(documentId && conversationId && status === "draft");

  const saveDraft = async () => {
    const dep = Number(deposit);
    if (!Number.isFinite(dep) || dep < 0) {
      toast.error(t("deposit"));
      return;
    }
    try {
      if (!documentId) {
        const rid = (roomId || existing.data?.room_id || "").trim();
        const tid = (tenantId || existing.data?.tenant_id || "").trim();
        if (!rid || !tid) {
          toast.error(t("missingParams"));
          return;
        }
        const row = await contractApi.createContractDocument({
          roomId: rid,
          tenantId: tid,
          templateId: templateId.trim() ? templateId.trim() : undefined,
          content: fileUrl ? undefined : content,
          fileUrl: fileUrl ?? undefined,
          depositAmount: dep,
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate).toISOString() : undefined,
        });
        setDocumentId(row.id);
        toast.success(t("draftSaved"));
        if (editId) void existing.refetch();
        void tplQ.refetch();
      } else {
        await contractApi.updateContractDocument(documentId, {
          content: fileUrl ? undefined : content,
          fileUrl: fileUrl ?? undefined,
          depositAmount: dep,
          startDate: startDate ? new Date(startDate).toISOString() : undefined,
          endDate: endDate ? new Date(endDate).toISOString() : undefined,
        });
        toast.success(t("draftSaved"));
        void existing.refetch();
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    }
  };

  const sendToTenant = async () => {
    if (!documentId || !conversationId) {
      toast.error(t("missingParams"));
      return;
    }
    contracts.sendContract.mutate(
      { id: documentId, conversationId },
      {
        onSuccess: () => {
          setSent(true);
          toast.success(t("sentOk"));
        },
        onError: (e: Error) => toast.error(e.message),
      },
    );
  };

  const onPdf = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setUploading(true);
    try {
      const url = await contractApi.uploadContractPdf(f);
      setFileUrl(url);
      toast.success("PDF ok");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (editId && existing.isLoading) {
    return (
      <WorkspaceLayout title={t("newTitle")}>
        <Skeleton className="h-96 rounded-2xl" />
      </WorkspaceLayout>
    );
  }

  if (editId && existing.data && existing.data.status !== "draft") {
    return (
      <WorkspaceLayout title={t("newTitle")}>
        <p className="text-sm text-muted">{t("notEditable")}</p>
      </WorkspaceLayout>
    );
  }

  return (
    <WorkspaceLayout title={t("newTitle")}>
      <div className="space-y-6">
        {missingChatContext && !editId ? (
          <p className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
            {t("missingParams")}
          </p>
        ) : null}

        <div className="grid gap-2">
          <span className="text-sm font-medium text-foreground">{t("template")}</span>
          <select
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
            value={templateId}
            onChange={(e) => setTemplateId(e.target.value)}
            disabled={Boolean(fileUrl)}
          >
            <option value="">{t("pickTemplate")}</option>
            {(tplQ.data ?? []).map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="shrink-0 text-sm font-medium text-foreground">{t("uploadPdf")}</span>
          <Input type="file" accept="application/pdf" className="max-w-xs" disabled={uploading} onChange={onPdf} />
          {fileUrl ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setFileUrl(null)}>
              Clear PDF
            </Button>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-1">
            <span className="text-sm font-medium text-foreground">{t("deposit")}</span>
            <Input value={deposit} onChange={(e) => setDeposit(e.target.value)} type="number" min={0} />
          </div>
          <div className="grid gap-1">
            <span className="text-sm font-medium text-foreground">{t("startDate")}</span>
            <Input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" />
          </div>
          <div className="grid gap-1">
            <span className="text-sm font-medium text-foreground">{t("endDate")}</span>
            <Input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="date" />
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="button" variant={mode === "edit" ? "secondary" : "ghost"} size="sm" onClick={() => setMode("edit")}>
            {t("editor")}
          </Button>
          <Button
            type="button"
            variant={mode === "preview" ? "secondary" : "ghost"}
            size="sm"
            onClick={() => setMode("preview")}
          >
            {t("preview")}
          </Button>
        </div>

        {mode === "edit" ? (
          <ContractEditor
            value={content}
            onChange={setContent}
            placeholder={t("editor")}
            readOnly={Boolean(fileUrl)}
          />
        ) : fileUrl ? (
          <p className="text-sm text-muted">{t("previewPdfOnly")}</p>
        ) : (
          <div className="space-y-3">
            <ContractPdfToolbar
              sourceHtml={content}
              filename={documentId ? `hop-dong-${documentId.slice(0, 8)}.pdf` : "hop-dong-soan-thao.pdf"}
            />
            <ContractPreview html={content} />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={() => void saveDraft()} disabled={contracts.sendContract.isPending}>
            {t("saveDraft")}
          </Button>
          <Button type="button" onClick={() => void sendToTenant()} disabled={!canSend || contracts.sendContract.isPending}>
            {t("sendTenant")}
          </Button>
        </div>
      </div>
    </WorkspaceLayout>
  );
}
