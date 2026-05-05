import { CONTRACT_ADMIN_PRINT_CSS } from "./contract-print-inline";

/** Mở tab in với cùng kiểu văn bản hành chính (nội dung inner của `.contract-admin-doc`). */
export function openContractPrintWindow(innerHtml: string): boolean {
  const w = window.open("", "_blank", "noopener,noreferrer,width=900,height=1200");
  if (!w) {
    return false;
  }
  const html = `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/><title>In hợp đồng</title><style>${CONTRACT_ADMIN_PRINT_CSS}</style></head><body><div class="contract-admin-doc">${innerHtml}</div><script>addEventListener("load",function(){setTimeout(function(){print();},200);});</script></body></html>`;
  w.document.open();
  w.document.write(html);
  w.document.close();
  return true;
}
