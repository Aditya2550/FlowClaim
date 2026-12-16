const rawBaseUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:3000/api";

const apiOrigin = rawBaseUrl.replace(/\/+$/, "").replace(/\/api(\/v1)?$/, "");

export function resolveReceiptUrl(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  if (trimmed.startsWith("/")) {
    return `${apiOrigin}${trimmed}`;
  }
  return `${apiOrigin}/${trimmed}`;
}

export function isPdfReceipt(url) {
  if (!url || typeof url !== "string") return false;
  return /\.pdf(\?.*)?$/i.test(url.trim());
}

