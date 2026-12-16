function escapeCsvCell(value) {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportExpensesToCsv(expenses = [], filenamePrefix = "flowclaim-expenses") {
  if (!Array.isArray(expenses) || expenses.length === 0) return false;

  const headers = [
    "Claim ID",
    "Date",
    "Employee",
    "Vendor",
    "Category",
    "Status",
    "Original Amount",
    "Original Currency",
    "Company Amount",
    "Company Currency",
    "GST",
    "Invoice Number",
    "Payment Method",
    "Description",
    "Receipt URL",
  ];

  const rows = expenses.map((item) => [
    item.id || "",
    item.submitted_at ? new Date(item.submitted_at).toISOString().split("T")[0] : "",
    item.employee_name || item.employee?.name || "",
    item.vendor || item.title || "",
    item.category || "",
    item.status || "",
    item.amount ?? "",
    item.currency || "",
    item.converted_amount ?? item.amount ?? "",
    item.base_currency || item.currency || "",
    item.gst ?? "",
    item.invoice_number || "",
    item.payment_method || "",
    item.description || "",
    item.receipt_url || "",
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ];

  // Include UTF-8 BOM so Excel opens currency symbols (₹, €, £) cleanly
  const blob = new Blob(["\uFEFF" + csvLines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().split("T")[0];
  link.href = url;
  link.download = `${filenamePrefix}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
}

