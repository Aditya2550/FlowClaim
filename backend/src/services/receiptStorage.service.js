import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

const MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

function getSafeExtension(file) {
  const fromMime = MIME_TO_EXT[String(file?.mimetype || "").toLowerCase()];
  if (fromMime) return fromMime;
  const ext = path.extname(file?.originalname || "").toLowerCase();
  if ([".jpg", ".jpeg", ".png", ".webp", ".pdf"].includes(ext)) return ext;
  return ".bin";
}

/**
 * Stores a receipt file in Supabase Storage if SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY
 * are configured, otherwise falls back to local disk under backend/uploads/receipts/.
 */
export async function saveReceiptFile(file, companyId = "general") {
  if (!file?.buffer) return null;

  const ext = getSafeExtension(file);
  const filename = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const safeCompany = String(companyId || "general").replace(/[^a-zA-Z0-9_-]/g, "");

  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_RECEIPTS_BUCKET || "receipts";

  if (supabaseUrl && supabaseKey) {
    const objectPath = `${safeCompany}/${filename}`;
    const uploadUrl = `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`;
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${supabaseKey}`,
        apikey: supabaseKey,
        "Content-Type": file.mimetype || "application/octet-stream",
        "x-upsert": "true",
      },
      body: file.buffer,
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => response.statusText);
      throw new Error(`Supabase Storage upload failed: ${detail}`);
    }

    return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
  }

  // Local disk fallback for development
  const uploadsDir = path.resolve("uploads", "receipts");
  await fs.mkdir(uploadsDir, { recursive: true });
  const diskPath = path.join(uploadsDir, filename);
  await fs.writeFile(diskPath, file.buffer);
  return `/uploads/receipts/${filename}`;
}

