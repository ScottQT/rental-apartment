/**
 * Chuẩn hoá HTML hiển thị / xuất PDF / in — giữ đồng bộ với ContractPreview.
 */
export function formatContractPreviewHtml(
  html: string | null | undefined,
  options?: { highlightPlaceholders?: boolean },
): string {
  const safe = html?.trim() ? html : "<p>—</p>";
  if (options?.highlightPlaceholders === false) {
    return safe;
  }
  return safe.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (_m, name: string) => {
    return `<span class="placeholder-token">{{${name}}}</span>`;
  });
}
