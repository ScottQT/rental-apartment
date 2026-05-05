/**
 * Giữ nội dung đồng bộ với `styles/contract-admin-doc.css` (cửa sổ in không load CSS app).
 */
export const CONTRACT_ADMIN_PRINT_CSS = `
@page { size: A4; margin: 14mm; }
.contract-admin-doc {
  font-family: "Times New Roman", Times, "DejaVu Serif", "Liberation Serif", serif;
  font-size: 14pt;
  line-height: 1.65;
  color: #111827;
  background: #ffffff;
  max-width: 210mm;
  margin-left: auto;
  margin-right: auto;
  padding: 18mm 16mm 20mm;
  box-sizing: border-box;
}
.contract-admin-doc h1 {
  text-align: center;
  font-size: 16pt;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  margin: 0 0 1.1em;
  line-height: 1.35;
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}
.contract-admin-doc h2 {
  font-size: 13.5pt;
  font-weight: 700;
  text-transform: uppercase;
  margin: 1.35em 0 0.55em;
  padding-bottom: 0.2em;
  border-bottom: 1px solid #374151;
  line-height: 1.35;
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}
.contract-admin-doc h3 {
  font-size: 13.5pt;
  font-weight: 700;
  margin: 1em 0 0.4em;
  line-height: 1.4;
  break-inside: avoid;
  page-break-inside: avoid;
  break-after: avoid;
  page-break-after: avoid;
}
.contract-admin-doc p {
  margin: 0.35em 0;
  text-align: justify;
  text-justify: inter-word;
  break-inside: avoid;
  page-break-inside: avoid;
  orphans: 3;
  widows: 3;
}
.contract-admin-doc ul,
.contract-admin-doc ol {
  margin: 0.3em 0 0.6em 0;
  padding-left: 1.5em;
  break-inside: avoid;
  page-break-inside: avoid;
}
.contract-admin-doc li {
  margin: 0.2em 0;
  text-align: justify;
  break-inside: avoid;
  page-break-inside: avoid;
}
.contract-admin-doc blockquote {
  break-inside: avoid;
  page-break-inside: avoid;
}
.contract-admin-doc table {
  break-inside: avoid;
  page-break-inside: avoid;
}
.contract-admin-doc thead { display: table-header-group; }
.contract-admin-doc tr {
  break-inside: avoid;
  page-break-inside: avoid;
}
.contract-admin-doc strong { font-weight: 700; }
.contract-admin-doc em { font-style: italic; }
.contract-admin-doc .placeholder-token {
  background: rgba(251, 191, 36, 0.2);
  padding: 0 0.15em;
  border-radius: 2px;
  font-family: ui-monospace, monospace;
  font-size: 0.92em;
}
@media print {
  .contract-admin-doc {
    max-width: none;
    padding: 12mm 14mm;
  }
  .contract-admin-doc .placeholder-token {
    background: transparent;
    border: 1px dashed #9ca3af;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
}
`;
