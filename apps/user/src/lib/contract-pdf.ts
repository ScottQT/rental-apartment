import html2pdf from "html2pdf.js";

export type ContractPdfOptions = {
  filename?: string;
};

/** Khớp vùng nội dung A4 với @page / .contract-admin-doc (html2pdf cắt ảnh theo inner height). */
const PDF_MARGIN_MM = [12, 14, 12, 14] as [number, number, number, number];

const CONTRACT_PDF_PAGE_BREAK_AVOID = [
  ".contract-admin-doc p",
  ".contract-admin-doc li",
  ".contract-admin-doc h1",
  ".contract-admin-doc h2",
  ".contract-admin-doc h3",
  ".contract-admin-doc ul",
  ".contract-admin-doc ol",
  ".contract-admin-doc blockquote",
  ".contract-admin-doc table",
  ".contract-admin-doc tr",
  ".contract-admin-doc .ProseMirror p",
  ".contract-admin-doc .ProseMirror li",
  ".contract-admin-doc .ProseMirror h1",
  ".contract-admin-doc .ProseMirror h2",
  ".contract-admin-doc .ProseMirror h3",
  ".contract-admin-doc .ProseMirror ul",
  ".contract-admin-doc .ProseMirror ol",
].join(", ");

const defaultOptions = {
  margin: PDF_MARGIN_MM,
  image: { type: "jpeg" as const, quality: 0.96 },
  html2canvas: {
    scale: 2,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
  },
  jsPDF: { unit: "mm" as const, format: "a4" as const, orientation: "portrait" as const },
  /* css: break-* từ stylesheet; avoid: chèn padding đẩy khối xuống trang sau (không dùng avoid-all — tránh chèn div trong <p>). */
  pagebreak: {
    mode: ["css", "legacy"] as const,
    avoid: [CONTRACT_PDF_PAGE_BREAK_AVOID],
  },
};

/**
 * Nút nguồn cho html2pdf: chỉ class + innerHTML, không set position:fixed / left âm.
 * html2pdf clone node kèm inline style; fixed + off-screen khiến bản clone vẫn neo viewport,
 * nằm ngoài vùng container mà html2canvas chụp → PDF trắng.
 */
function createContractPdfSource(html: string): HTMLDivElement {
  const host = document.createElement("div");
  host.className = "contract-admin-doc contract-pdf-export-host";
  host.innerHTML = html;
  return host;
}

async function prepareFonts(): Promise<void> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }
}

/**
 * Xuất PDF từ HTML (stylesheet `.contract-admin-doc` từ trang áp vào bản clone trong overlay của html2pdf).
 */
export async function downloadContractHtmlAsPdf(html: string, opts?: ContractPdfOptions): Promise<void> {
  await prepareFonts();
  const host = createContractPdfSource(html);
  const opt = {
    ...defaultOptions,
    filename: opts?.filename ?? "hop-dong.pdf",
  };
  await html2pdf().set(opt).from(host).save();
}

export async function contractHtmlToPdfBlob(html: string): Promise<Blob> {
  await prepareFonts();
  const host = createContractPdfSource(html);
  const opt = {
    ...defaultOptions,
    filename: "preview.pdf",
  };
  return (await html2pdf().set(opt).from(host).outputPdf("blob")) as Blob;
}
