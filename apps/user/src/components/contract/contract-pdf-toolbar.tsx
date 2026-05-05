"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { contractHtmlToPdfBlob, downloadContractHtmlAsPdf } from "@/lib/contract-pdf";
import { formatContractPreviewHtml } from "@/lib/contract-preview-html";
import { openContractPrintWindow } from "@/lib/contract-print";

type Props = {
  sourceHtml: string;
  filename?: string;
  /** Bản nháp: tô sáng {{ biến }}; bản đã thay thế: tắt. */
  highlightPlaceholders?: boolean;
};

export function ContractPdfToolbar({
  sourceHtml,
  filename = "hop-dong.pdf",
  highlightPlaceholders = true,
}: Props) {
  const t = useTranslations("Contract");
  const [showPdf, setShowPdf] = React.useState(false);
  const [pdfUrl, setPdfUrl] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);

  const innerHtml = React.useMemo(
    () =>
      formatContractPreviewHtml(sourceHtml, {
        highlightPlaceholders,
      }),
    [sourceHtml, highlightPlaceholders],
  );

  React.useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
      }
    };
  }, [pdfUrl]);

  const togglePdfPreview = () => {
    if (showPdf) {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl);
        setPdfUrl(null);
      }
      setShowPdf(false);
      return;
    }
    void (async () => {
      setLoading(true);
      try {
        const blob = await contractHtmlToPdfBlob(innerHtml);
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
        setShowPdf(true);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("pdfError"));
      } finally {
        setLoading(false);
      }
    })();
  };

  const onDownload = () => {
    void (async () => {
      setLoading(true);
      try {
        await downloadContractHtmlAsPdf(innerHtml, { filename });
        toast.success(t("pdfDownloadOk"));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("pdfError"));
      } finally {
        setLoading(false);
      }
    })();
  };

  const onPrint = () => {
    const ok = openContractPrintWindow(innerHtml);
    if (!ok) {
      toast.message(t("printPopupBlocked"));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="secondary" size="sm" disabled={loading} onClick={togglePdfPreview}>
          {showPdf ? t("pdfPreviewHide") : t("pdfPreview")}
        </Button>
        <Button type="button" variant="secondary" size="sm" disabled={loading} onClick={onDownload}>
          {t("downloadPdf")}
        </Button>
        <Button type="button" variant="ghost" size="sm" disabled={loading} onClick={onPrint}>
          {t("printContract")}
        </Button>
      </div>
      {showPdf && pdfUrl ? (
        <iframe title={t("pdfPreviewFrameTitle")} src={pdfUrl} className="h-[70vh] w-full rounded-xl border border-border bg-muted/30" />
      ) : null}
    </div>
  );
}
