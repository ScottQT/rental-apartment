"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { apiAssetUrl } from "@/lib/asset-url";
import { ContractPdfToolbar } from "@/components/contract/contract-pdf-toolbar";
import { formatContractPreviewHtml } from "@/lib/contract-preview-html";

export function ContractViewer({
  html,
  fileUrl,
  className,
  pdfFilename = "hop-dong.pdf",
}: {
  html: string | null;
  fileUrl: string | null;
  className?: string;
  pdfFilename?: string;
}) {
  if (fileUrl?.trim()) {
    const src = apiAssetUrl(fileUrl);
    return (
      <div className={cn("rounded-xl border border-border bg-card", className)}>
        <iframe title="Contract PDF" src={src} className="h-[70vh] w-full rounded-xl bg-background" />
      </div>
    );
  }

  const raw = html ?? "";
  const inner = formatContractPreviewHtml(raw, { highlightPlaceholders: false });
  return (
    <div className={cn("space-y-3", className)}>
      <ContractPdfToolbar sourceHtml={raw} filename={pdfFilename} highlightPlaceholders={false} />
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="contract-admin-doc" dangerouslySetInnerHTML={{ __html: inner }} />
      </div>
    </div>
  );
}
