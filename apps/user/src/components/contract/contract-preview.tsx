"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { formatContractPreviewHtml } from "@/lib/contract-preview-html";

export function ContractPreview({
  html,
  className,
  highlightPlaceholders = true,
}: {
  html: string;
  className?: string;
  highlightPlaceholders?: boolean;
}) {
  const formatted = formatContractPreviewHtml(html, { highlightPlaceholders });
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card", className)}>
      <div className="contract-admin-doc" dangerouslySetInnerHTML={{ __html: formatted }} />
    </div>
  );
}
