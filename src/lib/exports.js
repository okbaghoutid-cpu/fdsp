export function exportExcel(filename, title, headers, rows) {
  const esc = (value) =>
    String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

  const html = `<html dir="rtl"><head><meta charset="utf-8" /><style>
    table{border-collapse:collapse;font-family:Tahoma,'Segoe UI',sans-serif;font-size:12px}
    th,td{border:1px solid #5f6b66;padding:6px 8px;text-align:center;vertical-align:middle}
    th{background:#0f5132;color:#fff;font-weight:bold}
    h2{font-family:Tahoma,'Segoe UI',sans-serif;color:#0f5132;text-align:center}
    p{text-align:center;font-family:Tahoma,sans-serif;font-size:11px;color:#555}
  </style></head><body>
    <h2>${esc(title)}</h2>
    <table><thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <p>جامعة أم البواقي — كلية الحقوق والعلوم السياسية · Exam Guard</p>
  </body></html>`;

  const blob = new Blob(["\uFEFF", html], { type: "application/vnd.ms-excel;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".xls") ? filename : `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ar-DZ", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateShort(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("ar-DZ", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}