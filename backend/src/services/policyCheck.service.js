import { pool } from "../config/db.js";

let policySupportEnsured = false;

export async function ensurePolicySupport(client = pool) {
  if (policySupportEnsured) return;
  await client.query(`
    ALTER TABLE companies
      ADD COLUMN IF NOT EXISTS policy_config JSONB NOT NULL DEFAULT '{}'::jsonb
  `);
  await client.query(`
    ALTER TABLE expenses
      ADD COLUMN IF NOT EXISTS policy_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
      ADD COLUMN IF NOT EXISTS duplicate_of UUID REFERENCES expenses(id) ON DELETE SET NULL,
      ADD COLUMN IF NOT EXISTS risk_level VARCHAR(10)
  `);
  policySupportEnsured = true;
}

export const DEFAULT_POLICY = {
  categoryCaps: {
    Travel: 25000,
    Food: 1500,
    Office: 10000,
    Other: 5000,
  },
  receiptRequiredAbove: 500,
};

export async function getCompanyPolicy(companyId, client = pool) {
  await ensurePolicySupport(client);
  const res = await client.query(
    "SELECT currency, policy_config FROM companies WHERE id = $1",
    [companyId],
  );
  const row = res.rows[0];
  const cfg = row?.policy_config || {};
  return {
    currency: row?.currency || "INR",
    categoryCaps: {
      ...DEFAULT_POLICY.categoryCaps,
      ...(cfg.categoryCaps || {}),
    },
    receiptRequiredAbove:
      cfg.receiptRequiredAbove !== undefined
        ? Number(cfg.receiptRequiredAbove)
        : DEFAULT_POLICY.receiptRequiredAbove,
  };
}

export async function evaluateExpensePolicy(
  {
    expenseId = null,
    userId,
    companyId,
    amount,
    convertedAmount,
    category,
    vendor,
    receiptUrl,
    submittedAt,
  },
  client = pool,
) {
  const policy = await getCompanyPolicy(companyId, client);
  const flags = [];
  let duplicateOf = null;

  const cap = Number(policy.categoryCaps?.[category] || 0);
  const conv = Number(convertedAmount || 0);

  if (cap > 0 && conv > cap) {
    flags.push({
      code: "EXCEEDS_CATEGORY_CAP",
      label: `Exceeds ${category} cap (${policy.currency} ${cap.toLocaleString("en-US")})`,
    });
  }

  const receiptThreshold = Number(policy.receiptRequiredAbove || 0);
  if (receiptThreshold > 0 && conv > receiptThreshold && !receiptUrl) {
    flags.push({
      code: "MISSING_RECEIPT",
      label: `Receipt required above ${policy.currency} ${receiptThreshold.toLocaleString("en-US")}`,
    });
  }

  // Duplicate check: same employee, same vendor, same amount, within ±1 day
  const cleanVendor = String(vendor || "").trim();
  if (cleanVendor && Number(amount) > 0) {
    const refDate = submittedAt ? new Date(submittedAt) : new Date();
    const validDate = Number.isNaN(refDate.getTime()) ? new Date() : refDate;
    const dupRes = await client.query(
      `SELECT id, vendor, amount, submitted_at
       FROM expenses
       WHERE company_id = $1
         AND user_id = $2
         AND ($3::uuid IS NULL OR id <> $3::uuid)
         AND status <> 'rejected'
         AND LOWER(TRIM(COALESCE(vendor, ''))) = LOWER(TRIM($4))
         AND ABS(amount - $5::numeric) < 0.01
         AND submitted_at BETWEEN ($6::timestamptz - INTERVAL '1 day') AND ($6::timestamptz + INTERVAL '1 day')
       ORDER BY submitted_at DESC
       LIMIT 1`,
      [companyId, userId, expenseId, cleanVendor, Number(amount), validDate.toISOString()],
    );

    if (dupRes.rows[0]) {
      duplicateOf = dupRes.rows[0].id;
      flags.push({
        code: "POSSIBLE_DUPLICATE",
        label: `Possible duplicate of #${String(duplicateOf).slice(0, 8)}`,
        duplicate_id: duplicateOf,
      });
    }
  }

  let riskLevel = "LOW";
  if (duplicateOf || conv >= 5000) {
    riskLevel = "HIGH";
  } else if (flags.length > 0 || conv >= 1000) {
    riskLevel = "MEDIUM";
  }

  return { policyFlags: flags, duplicateOf, riskLevel };
}

