import { pool } from "../../config/db.js";
import { ensurePolicySupport } from "../../services/policyCheck.service.js";

let payoutColumnsEnsured = false;

async function ensurePayoutColumns(client = pool) {
  if (payoutColumnsEnsured) return;
  await client.query(`
    ALTER TABLE expenses
      ADD COLUMN IF NOT EXISTS payout_status VARCHAR(20) NOT NULL DEFAULT 'unpaid',
      ADD COLUMN IF NOT EXISTS payout_reference TEXT,
      ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS paid_by UUID REFERENCES users(id) ON DELETE SET NULL
  `);
  payoutColumnsEnsured = true;
}

let draftSupportEnsured = false;

export async function ensureDraftSupport(client = pool) {
  if (draftSupportEnsured) return;
  await client.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_enum
        WHERE enumlabel = 'draft'
          AND enumtypid = (SELECT oid FROM pg_type WHERE typname = 'expense_status')
      ) THEN
        ALTER TYPE expense_status ADD VALUE 'draft';
      END IF;
    END $$;
  `);
  await client.query(`
    ALTER TABLE approval_steps
      ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE
  `);
  draftSupportEnsured = true;
}

export const expensesModel = {
  async findCompanyBaseCurrency(companyId, client = pool) {
    const result = await client.query(
      "SELECT id, currency FROM companies WHERE id = $1",
      [companyId],
    );
    return result.rows[0] || null;
  },

  async findUserById(userId, client = pool) {
    const result = await client.query(
      "SELECT id, company_id, role, manager_id FROM users WHERE id = $1",
      [userId],
    );
    return result.rows[0] || null;
  },

  async listCompanyUsersByRole(companyId, role, client = pool) {
    const result = await client.query(
      "SELECT id, role FROM users WHERE company_id = $1 AND role = $2 ORDER BY created_at ASC",
      [companyId, role],
    );
    return result.rows;
  },

  async getSequentialApprovalRule(companyId, client = pool) {
    const result = await client.query(
      `SELECT id, type, config
       FROM approval_rules
       WHERE company_id = $1 AND type = 'sequential'
       ORDER BY created_at DESC
       LIMIT 1`,
      [companyId],
    );
    return result.rows[0] || null;
  },

  async insertExpense(payload, client = pool) {
    await ensureDraftSupport(client);
    await ensurePolicySupport(client);
    const result = await client.query(
      `INSERT INTO expenses
     (user_id, company_id, amount, currency, converted_amount, base_currency, category, vendor, description, receipt_url, status, gst, invoice_number, payment_method, submitted_at, policy_flags, duplicate_of, risk_level)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, COALESCE($15::timestamptz, NOW()), $16::jsonb, $17::uuid, $18)
     RETURNING *`,
      [
        payload.userId,
        payload.companyId,
        payload.amount,
        payload.currency,
        payload.convertedAmount,
        payload.baseCurrency,
        payload.category,
        payload.vendor,
        payload.description,
        payload.receiptUrl,
        payload.status || "pending",
        payload.gst ?? null,
        payload.invoiceNumber ?? null,
        payload.paymentMethod ?? null,
        payload.submittedAt ?? null,
        JSON.stringify(payload.policyFlags || []),
        payload.duplicateOf || null,
        payload.riskLevel || "LOW",
      ],
    );
    return result.rows[0];
  },

  async updateExpenseFields(expenseId, companyId, payload, client = pool) {
    const result = await client.query(
      `UPDATE expenses
       SET
         amount = COALESCE($3, amount),
         currency = COALESCE($4, currency),
         converted_amount = COALESCE($5, converted_amount),
         base_currency = COALESCE($6, base_currency),
         category = COALESCE($7, category),
         vendor = CASE WHEN $8::boolean THEN $9 ELSE vendor END,
         description = CASE WHEN $10::boolean THEN $11 ELSE description END,
         receipt_url = CASE WHEN $12::boolean THEN $13 ELSE receipt_url END,
         gst = CASE WHEN $14::boolean THEN $15 ELSE gst END,
         invoice_number = CASE WHEN $16::boolean THEN $17 ELSE invoice_number END,
         payment_method = CASE WHEN $18::boolean THEN $19 ELSE payment_method END,
         submitted_at = COALESCE($20::timestamptz, submitted_at),
         status = COALESCE($21, status),
         policy_flags = COALESCE($22::jsonb, policy_flags),
         duplicate_of = CASE WHEN $23::boolean THEN $24::uuid ELSE duplicate_of END,
         risk_level = COALESCE($25, risk_level),
         updated_at = NOW()
       WHERE id = $1 AND company_id = $2
       RETURNING *`,
      [
        expenseId,
        companyId,
        payload.amount ?? null,
        payload.currency ?? null,
        payload.convertedAmount ?? null,
        payload.baseCurrency ?? null,
        payload.category ?? null,
        payload.vendor !== undefined,
        payload.vendor || null,
        payload.description !== undefined,
        payload.description || null,
        payload.receiptUrl !== undefined,
        payload.receiptUrl || null,
        payload.gst !== undefined,
        payload.gst ?? null,
        payload.invoiceNumber !== undefined,
        payload.invoiceNumber || null,
        payload.paymentMethod !== undefined,
        payload.paymentMethod || null,
        payload.submittedAt ?? null,
        payload.status ?? null,
        payload.policyFlags !== undefined
          ? JSON.stringify(payload.policyFlags)
          : null,
        payload.duplicateOf !== undefined,
        payload.duplicateOf || null,
        payload.riskLevel ?? null,
      ],
    );
    return result.rows[0] || null;
  },

  async archiveStepsForExpense(expenseId, client = pool) {
    await ensureDraftSupport(client);
    await client.query(
      "UPDATE approval_steps SET is_archived = TRUE WHERE expense_id = $1 AND COALESCE(is_archived, FALSE) = FALSE",
      [expenseId],
    );
  },

  async insertApprovalStep({ expenseId, approverId, sequence }, client = pool) {
    const result = await client.query(
      `INSERT INTO approval_steps (expense_id, approver_id, sequence, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
      [expenseId, approverId, sequence],
    );
    return result.rows[0];
  },

  async getExpenseWithSteps(expenseId, client = pool) {
    await ensureDraftSupport(client);
    const result = await client.query(
      `SELECT
         e.*,
         u.name AS employee_name,
         u.role AS employee_role,
         COALESCE(steps.approval_steps, '[]'::json) AS approval_steps
       FROM expenses e
       LEFT JOIN users u ON u.id = e.user_id
       LEFT JOIN LATERAL (
         SELECT json_agg(
           json_build_object(
             'id', s.id,
             'approver_id', s.approver_id,
             'sequence', s.sequence,
             'status', s.status,
             'comment', s.comment,
             'acted_at', s.acted_at
           )
           ORDER BY s.sequence
         ) AS approval_steps
         FROM approval_steps s
         WHERE s.expense_id = e.id
           AND COALESCE(s.is_archived, FALSE) = FALSE
       ) steps ON TRUE
       WHERE e.id = $1`,
      [expenseId],
    );
    return result.rows[0] || null;
  },

  async listExpenses({ userId, companyId, role, status }, client = pool) {
    await ensureDraftSupport(client);
    const params = [];
    const where = [];

    if (String(role).toLowerCase() === "employee") {
      params.push(userId);
      where.push(`e.user_id = $${params.length}`);
    } else {
      params.push(companyId);
      where.push(`e.company_id = $${params.length}`);
      if (status) {
        params.push(status);
        where.push(`e.status = $${params.length}`);
      }
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const result = await client.query(
      `SELECT
         e.*,
         u.name AS employee_name,
         u.role AS employee_role,
         COALESCE(steps.approval_steps, '[]'::json) AS approval_steps
       FROM expenses e
       LEFT JOIN users u ON u.id = e.user_id
       LEFT JOIN LATERAL (
         SELECT json_agg(
           json_build_object(
             'id', s.id,
             'approver_id', s.approver_id,
             'sequence', s.sequence,
             'status', s.status,
             'comment', s.comment,
             'acted_at', s.acted_at
           )
           ORDER BY s.sequence
         ) AS approval_steps
         FROM approval_steps s
         WHERE s.expense_id = e.id
           AND COALESCE(s.is_archived, FALSE) = FALSE
       ) steps ON TRUE
       ${whereSql}
       ORDER BY e.submitted_at DESC`,
      params,
    );
    return result.rows;
  },

  async listPendingForApprover({ userId, companyId }, client = pool) {
    await ensureDraftSupport(client);
    const result = await client.query(
      `SELECT
         e.*,
         u.name AS employee_name,
         u.role AS employee_role,
         COALESCE(steps.approval_steps, '[]'::json) AS approval_steps
       FROM expenses e
       LEFT JOIN users u ON u.id = e.user_id
       JOIN approval_steps s
         ON s.expense_id = e.id
       LEFT JOIN LATERAL (
         SELECT json_agg(
           json_build_object(
             'id', t.id,
             'approver_id', t.approver_id,
             'sequence', t.sequence,
             'status', t.status,
             'comment', t.comment,
             'acted_at', t.acted_at
           )
           ORDER BY t.sequence
         ) AS approval_steps
         FROM approval_steps t
         WHERE t.expense_id = e.id
           AND COALESCE(t.is_archived, FALSE) = FALSE
       ) steps ON TRUE
       WHERE e.company_id = $1
         AND e.status = 'pending'
         AND s.approver_id = $2
         AND s.status = 'pending'
         AND COALESCE(s.is_archived, FALSE) = FALSE
         AND NOT EXISTS (
           SELECT 1
           FROM approval_steps prev
           WHERE prev.expense_id = s.expense_id
             AND COALESCE(prev.is_archived, FALSE) = FALSE
             AND prev.sequence < s.sequence
             AND prev.status <> 'approved'
         )
       ORDER BY e.submitted_at ASC`,
      [companyId, userId],
    );
    return result.rows;
  },

  async findCurrentTurnStep({ expenseId, approverId }, client = pool) {
    const result = await client.query(
      `SELECT s.*
       FROM approval_steps s
       WHERE s.expense_id = $1
         AND s.approver_id = $2
         AND s.status = 'pending'
         AND NOT EXISTS (
           SELECT 1
           FROM approval_steps prev
           WHERE prev.expense_id = s.expense_id
             AND prev.sequence < s.sequence
             AND prev.status <> 'approved'
         )
       ORDER BY s.sequence ASC
       LIMIT 1`,
      [expenseId, approverId],
    );
    return result.rows[0] || null;
  },

  async markStepApproved({ stepId, comment }, client = pool) {
    await client.query(
      `UPDATE approval_steps
       SET status = 'approved', comment = COALESCE($2, comment), acted_at = NOW()
       WHERE id = $1`,
      [stepId, comment || null],
    );
  },

  async markStepRejected({ stepId, comment }, client = pool) {
    await client.query(
      `UPDATE approval_steps
       SET status = 'rejected', comment = $2, acted_at = NOW()
       WHERE id = $1`,
      [stepId, comment],
    );
  },

  async countPendingSteps(expenseId, client = pool) {
    const result = await client.query(
      "SELECT COUNT(*)::int AS count FROM approval_steps WHERE expense_id = $1 AND status = 'pending'",
      [expenseId],
    );
    return result.rows[0].count;
  },

  async updateExpenseStatus(expenseId, status, client = pool) {
    await client.query("UPDATE expenses SET status = $2 WHERE id = $1", [
      expenseId,
      status,
    ]);
  },

  async findExpenseForCompany(expenseId, companyId, client = pool) {
    const result = await client.query(
      "SELECT * FROM expenses WHERE id = $1 AND company_id = $2",
      [expenseId, companyId],
    );
    return result.rows[0] || null;
  },

  async listPayouts({ companyId, payoutStatus }, client = pool) {
    await ensurePayoutColumns(client);
    const params = [companyId];
    let filterSql = "";
    if (payoutStatus && payoutStatus !== "all") {
      params.push(payoutStatus);
      filterSql = `AND COALESCE(e.payout_status, 'unpaid') = $${params.length}`;
    }

    const result = await client.query(
      `SELECT
         e.*,
         u.name AS employee_name,
         u.email AS employee_email,
         u.department AS employee_department,
         p.name AS paid_by_name
       FROM expenses e
       LEFT JOIN users u ON u.id = e.user_id
       LEFT JOIN users p ON p.id = e.paid_by
       WHERE e.company_id = $1
         AND e.status = 'approved'
         ${filterSql}
       ORDER BY
         CASE COALESCE(e.payout_status, 'unpaid')
           WHEN 'unpaid' THEN 1
           WHEN 'scheduled' THEN 2
           ELSE 3
         END,
         e.submitted_at DESC`,
      params,
    );
    return result.rows;
  },

  async markExpensesPayout(
    { expenseIds, companyId, payoutStatus, payoutReference, paidAt, paidBy },
    client = pool,
  ) {
    await ensurePayoutColumns(client);
    const isPaid = payoutStatus === "paid";
    const result = await client.query(
      `UPDATE expenses
       SET
         payout_status = $3,
         payout_reference = COALESCE($4, payout_reference),
         paid_at = CASE WHEN $5::boolean THEN COALESCE($6::timestamptz, NOW()) ELSE NULL END,
         paid_by = CASE WHEN $5::boolean THEN $7::uuid ELSE NULL END,
         updated_at = NOW()
       WHERE id = ANY($1::uuid[])
         AND company_id = $2
         AND status = 'approved'
       RETURNING *`,
      [
        expenseIds,
        companyId,
        payoutStatus,
        payoutReference || null,
        isPaid,
        paidAt || null,
        paidBy || null,
      ],
    );
    return result.rows;
  },
};
