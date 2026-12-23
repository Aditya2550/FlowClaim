import multer from "multer";
import { extractReceiptData } from "./ocr.service.js";
import { saveReceiptFile } from "../../services/receiptStorage.service.js";
import { evaluateExpensePolicy } from "../../services/policyCheck.service.js";
import { ocrResponseSchema } from "./expenses.validator.js";
import { pool } from "../../config/db.js";
import { notificationsModel } from "../notifications/notifications.model.js";
import { safeNotify } from "../../services/notification.service.js";
import {
  getApprovalTimeline,
  getCurrentPendingApprover,
  getPendingApprovers,
  initializeApprovalSteps,
  processApproval,
} from "../../services/approvalEngine.js";
import { expensesModel } from "./expenses.model.js";

function fail(res, status, error) {
  return res.status(status).json({ success: false, error });
}

function ok(res, status, data) {
  return res.status(status).json({ success: true, data });
}

async function convertUsingExchangeRateApi(amount, fromCurrency, toCurrency) {
  if (fromCurrency === toCurrency) {
    return { convertedAmount: Number(amount), rate: 1 };
  }

  const source = String(fromCurrency).toUpperCase();
  const target = String(toCurrency).toUpperCase();
  const res = await fetch(`https://open.er-api.com/v6/latest/${source}`);
  const data = await res.json();

  if (!res.ok || data?.result !== "success" || !data?.rates?.[target]) {
    throw new Error("Currency conversion unavailable");
  }

  const rate = Number(data.rates[target]);
  return {
    rate,
    convertedAmount: Number((Number(amount) * rate).toFixed(2)),
  };
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];
    const allowedExtensions = /\.(jpg|jpeg|png|webp|pdf)$/i;

    const mimeOk = allowedMimes.includes(file.mimetype);
    const extOk = allowedExtensions.test(file.originalname);

    if (!mimeOk && !extOk) {
      return cb(new Error("Only JPEG, PNG, WEBP, or PDF files are allowed"));
    }
    cb(null, true);
  },
});

export const uploadReceiptMiddleware = upload.single("receipt");

export async function createExpense(req, res) {
  try {
    const allowedRoles = [
      "employee",
      "manager",
      "admin",
      "director",
      "finance",
    ];
    if (!allowedRoles.includes(String(req.user.role).toLowerCase())) {
      return fail(res, 403, "Not authorized to submit expenses");
    }

    const {
      amount,
      currency,
      category,
      vendor,
      description,
      date,
      receipt_url,
      gst,
      invoice_number,
      payment_method,
      status = "pending",
    } = req.body;

    const isDraft = String(status).toLowerCase() === "draft";
    if (!isDraft && (!amount || Number(amount) <= 0)) {
      return fail(res, 400, "Amount must be greater than zero");
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const submitter = await expensesModel.findUserById(
        req.user.userId,
        client,
      );
      if (!submitter || submitter.company_id !== req.user.companyId) {
        await client.query("ROLLBACK");
        return fail(res, 403, "User does not belong to this company");
      }

      const company = await expensesModel.findCompanyBaseCurrency(
        req.user.companyId,
        client,
      );
      if (!company) {
        await client.query("ROLLBACK");
        return fail(res, 404, "Company not found");
      }

      const conversion = await convertUsingExchangeRateApi(
        amount,
        currency,
        company.currency,
      );

      const policyResult = isDraft
        ? { policyFlags: [], duplicateOf: null, riskLevel: "LOW" }
        : await evaluateExpensePolicy(
            {
              userId: req.user.userId,
              companyId: req.user.companyId,
              amount: Number(amount),
              convertedAmount: conversion.convertedAmount,
              category,
              vendor: vendor || null,
              receiptUrl: receipt_url || null,
              submittedAt: date || null,
            },
            client,
          );

      const expense = await expensesModel.insertExpense(
        {
          userId: req.user.userId,
          companyId: req.user.companyId,
          amount: Number(amount),
          currency: String(currency).toUpperCase(),
          convertedAmount: conversion.convertedAmount,
          baseCurrency: String(company.currency).toUpperCase(),
          category,
          vendor: vendor || null,
          description: description || null,
          receiptUrl: receipt_url || null,
          status: isDraft ? "draft" : "pending",
          gst: gst ?? null,
          invoiceNumber: invoice_number ?? null,
          paymentMethod: payment_method ?? null,
          submittedAt: date || null,
          policyFlags: policyResult.policyFlags,
          duplicateOf: policyResult.duplicateOf,
          riskLevel: policyResult.riskLevel,
        },
        client,
      );

      if (!isDraft) {
        await initializeApprovalSteps(expense.id, req.user.companyId, client);
      }

      await client.query("COMMIT");

      const created = await expensesModel.getExpenseWithSteps(expense.id);

      if (!isDraft) {
        const pendingApprovers = await getPendingApprovers(expense.id, pool);
        for (const approver of pendingApprovers) {
          await safeNotify({
            userId: approver.id,
            title: "New expense pending your approval",
            body: `${submitter.name || "An employee"} submitted a ${category} expense for ${currency} ${amount}.`,
            expenseId: expense.id,
            type: "approval_requested",
          });
        }
      }

      return ok(res, 201, created);
    } catch (error) {
      await client.query("ROLLBACK");
      return fail(res, 500, error.message || "Failed to create expense");
    } finally {
      client.release();
    }
  } catch (error) {
    return fail(res, 500, error.message || "Failed to create expense");
  }
}

export async function listExpenses(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (
      !["employee", "manager", "admin", "director", "finance"].includes(role)
    ) {
      return fail(res, 403, "Not allowed");
    }

    const status = req.query.status
      ? String(req.query.status).toLowerCase()
      : undefined;
    if (status && !["pending", "approved", "rejected", "draft"].includes(status)) {
      return fail(res, 400, "Invalid status filter");
    }

    const rows = await expensesModel.listExpenses({
      userId: req.user.userId,
      companyId: req.user.companyId,
      role,
      status,
    });

    return ok(res, 200, rows);
  } catch (error) {
    return fail(res, 500, error.message || "Failed to fetch expenses");
  }
}

export async function listPendingForApprover(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["manager", "admin", "director", "finance"].includes(role)) {
      return fail(
        res,
        403,
        "Only director/finance/admin/manager can view pending approvals",
      );
    }

    const rows = await expensesModel.listPendingForApprover({
      userId: req.user.userId,
      companyId: req.user.companyId,
    });

    return ok(res, 200, rows);
  } catch (error) {
    return fail(res, 500, error.message || "Failed to fetch pending approvals");
  }
}

export async function approveExpense(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["manager", "admin", "director", "finance"].includes(role)) {
      return fail(
        res,
        403,
        "Only director/finance/admin/manager can approve expenses",
      );
    }

    const { id } = req.params;
    const { comment } = req.body;
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const expense = await expensesModel.findExpenseForCompany(
        id,
        req.user.companyId,
        client,
      );
      if (!expense) {
        await client.query("ROLLBACK");
        return fail(res, 404, "Expense not found");
      }

      const engineResult = await processApproval(
        id,
        req.user.userId,
        "approved",
        comment,
        client,
      );

      await client.query("COMMIT");

      try {
        await notificationsModel.resolveExpenseNotifications(
          req.user.userId,
          expense.id,
        );
      } catch (err) {
        console.error("Failed to resolve expense notifications:", err.message);
      }

      if (engineResult.done && engineResult.status === "approved") {
        try {
          await notificationsModel.resolveAllForExpense(expense.id);
        } catch (err) {
          console.error(
            "Failed to resolve all expense notifications:",
            err.message,
          );
        }

        await safeNotify({
          userId: expense.user_id,
          title: "Expense approved",
          body: `Your ${expense.category} expense for ${expense.currency} ${expense.amount} has been fully approved.`,
          expenseId: expense.id,
          type: "expense_approved",
        });
      } else if (!engineResult.done && engineResult.nextApproverId) {
        await safeNotify({
          userId: engineResult.nextApproverId,
          title: "Expense pending your approval",
          body: `${expense.category} expense for ${expense.currency} ${expense.amount} needs your review.`,
          expenseId: expense.id,
          type: "approval_requested",
        });
      }

      const updated = await expensesModel.getExpenseWithSteps(id);
      const currentPendingApprover = await getCurrentPendingApprover(id, pool);
      const timeline = await getApprovalTimeline(id, pool);
      return ok(res, 200, {
        ...updated,
        engine: engineResult,
        currentPendingApprover,
        timeline,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      if (error.message === "Expense not found")
        return fail(res, 404, error.message);
      if (error.message === "Not your turn to approve")
        return fail(res, 403, error.message);
      if (error.message === "Expense already finalized")
        return fail(res, 400, error.message);
      return fail(res, 500, error.message || "Failed to approve expense");
    } finally {
      client.release();
    }
  } catch (error) {
    return fail(res, 500, error.message || "Failed to approve expense");
  }
}

export async function rejectExpense(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["manager", "admin", "director", "finance"].includes(role)) {
      return fail(
        res,
        403,
        "Only director/finance/admin/manager can reject expenses",
      );
    }

    const { id } = req.params;
    const { comment } = req.body;
    if (!comment || !String(comment).trim()) {
      return fail(res, 400, "comment is required");
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const expense = await expensesModel.findExpenseForCompany(
        id,
        req.user.companyId,
        client,
      );
      if (!expense) {
        await client.query("ROLLBACK");
        return fail(res, 404, "Expense not found");
      }

      const engineResult = await processApproval(
        id,
        req.user.userId,
        "rejected",
        String(comment).trim(),
        client,
      );

      await client.query("COMMIT");
      try {
        await notificationsModel.resolveExpenseNotifications(
          req.user.userId,
          expense.id,
        );
      } catch (err) {
        console.error("Failed to resolve expense notifications:", err.message);
      }

      try {
        await notificationsModel.resolveAllForExpense(expense.id);
      } catch (err) {
        console.error(
          "Failed to resolve all expense notifications:",
          err.message,
        );
      }

      await safeNotify({
        userId: expense.user_id,
        title: "Expense rejected",
        body: `Your ${expense.category} expense for ${expense.currency} ${expense.amount} was rejected: ${String(comment).trim()}`,
        expenseId: expense.id,
        type: "expense_rejected",
      });
      const updated = await expensesModel.getExpenseWithSteps(id);
      const currentPendingApprover = await getCurrentPendingApprover(id, pool);
      const timeline = await getApprovalTimeline(id, pool);
      return ok(res, 200, {
        ...updated,
        engine: engineResult,
        currentPendingApprover,
        timeline,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      if (error.message === "Expense not found")
        return fail(res, 404, error.message);
      if (error.message === "Not your turn to approve")
        return fail(res, 403, error.message);
      if (error.message === "Expense already finalized")
        return fail(res, 400, error.message);
      if (error.message === "Rejection comment is required")
        return fail(res, 400, error.message);
      return fail(res, 500, error.message || "Failed to reject expense");
    } finally {
      client.release();
    }
  } catch (error) {
    return fail(res, 500, error.message || "Failed to reject expense");
  }
}

export async function uploadReceipt(req, res) {
  try {
    if (!req.file) {
      return fail(res, 400, "No receipt file uploaded");
    }

    const receiptUrl = await saveReceiptFile(req.file, req.user?.companyId);
    return ok(res, 201, { receipt_url: receiptUrl });
  } catch (error) {
    console.error("Receipt upload error:", error?.message || error);
    return fail(res, 500, error.message || "Failed to upload receipt");
  }
}

export async function parseReceipt(req, res) {
  try {
    if (!req.file) {
      return fail(res, 400, "No receipt image uploaded");
    }

    console.log(
      "File being processed:",
      req.file.originalname,
      req.file.size,
      "bytes",
    );

    const [extracted, storedUrl] = await Promise.all([
      extractReceiptData(req.file.buffer, req.file.mimetype),
      saveReceiptFile(req.file, req.user?.companyId).catch((err) => {
        console.error("Receipt storage warning:", err?.message || err);
        return null;
      }),
    ]);

    const validated = ocrResponseSchema.safeParse(extracted);
    if (!validated.success) {
      return fail(res, 502, "OCR returned unexpected data format");
    }

    return ok(res, 200, {
      ...validated.data,
      receipt_url: storedUrl,
    });
  } catch (error) {
    console.error("OCR Error processing receipt:", error?.message || error);
    return fail(res, 500, error.message || "Failed to process receipt");
  }
}

export async function getExpenseApprovalStatus(req, res) {
  try {
    const { id } = req.params;
    const expense = await expensesModel.findExpenseForCompany(
      id,
      req.user.companyId,
      pool,
    );
    if (!expense) {
      return fail(res, 404, "Expense not found");
    }

    const role = String(req.user.role || "").toLowerCase();
    if (role === "employee" && expense.user_id !== req.user.userId) {
      return fail(res, 403, "Not authorized to view this expense");
    }

    const timeline = await getApprovalTimeline(id, pool);
    const pendingApprovers = await getPendingApprovers(id, pool);
    const approvedCount = timeline.filter(
      (step) => step.status === "approved",
    ).length;
    const totalSteps = timeline.length;
    const currentStep = pendingApprovers[0]?.sequence || null;

    return ok(res, 200, {
      currentStep,
      totalSteps,
      approvedCount,
      pendingApprovers,
      timeline,
    });
  } catch (error) {
    return fail(res, 500, error.message || "Failed to fetch approval status");
  }
}

export async function listPayouts(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["finance", "admin"].includes(role)) {
      return fail(res, 403, "Only finance or admin can view payouts");
    }

    const payoutStatus = req.query.payout_status
      ? String(req.query.payout_status).toLowerCase()
      : "all";
    if (!["all", "unpaid", "scheduled", "paid"].includes(payoutStatus)) {
      return fail(res, 400, "Invalid payout_status filter");
    }

    const rows = await expensesModel.listPayouts({
      companyId: req.user.companyId,
      payoutStatus,
    });
    return ok(res, 200, rows);
  } catch (error) {
    return fail(res, 500, error.message || "Failed to fetch payouts");
  }
}

async function notifyPayoutUpdates(expenses, payoutStatus, payoutReference) {
  for (const exp of expenses) {
    const amount = Number(exp.converted_amount || exp.amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const currency = exp.base_currency || exp.currency || "";
    const refPart = payoutReference ? ` · Ref #${payoutReference}` : "";

    await safeNotify({
      userId: exp.user_id,
      title: payoutStatus === "paid" ? "Reimbursement paid" : "Reimbursement scheduled",
      body:
        payoutStatus === "paid"
          ? `Your ${currency} ${amount} claim was paid${refPart}.`
          : `Your ${currency} ${amount} claim is scheduled for payout${refPart}.`,
      expenseId: exp.id,
      type: "expense_approved",
    });
  }
}

export async function payExpense(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["finance", "admin"].includes(role)) {
      return fail(res, 403, "Only finance or admin can record payouts");
    }

    const { id } = req.params;
    const { payout_status = "paid", payout_reference = null, paid_at = null } = req.body || {};

    const updated = await expensesModel.markExpensesPayout({
      expenseIds: [id],
      companyId: req.user.companyId,
      payoutStatus: payout_status,
      payoutReference: payout_reference,
      paidAt: paid_at,
      paidBy: req.user.userId,
    });

    if (!updated.length) {
      return fail(res, 404, "Approved expense not found");
    }

    await notifyPayoutUpdates(updated, payout_status, payout_reference);
    return ok(res, 200, updated[0]);
  } catch (error) {
    return fail(res, 500, error.message || "Failed to update payout");
  }
}

export async function batchPayExpenses(req, res) {
  try {
    const role = String(req.user.role || "").toLowerCase();
    if (!["finance", "admin"].includes(role)) {
      return fail(res, 403, "Only finance or admin can record payouts");
    }

    const {
      expense_ids = [],
      payout_status = "paid",
      payout_reference = null,
      paid_at = null,
    } = req.body || {};

    const updated = await expensesModel.markExpensesPayout({
      expenseIds: expense_ids,
      companyId: req.user.companyId,
      payoutStatus: payout_status,
      payoutReference: payout_reference,
      paidAt: paid_at,
      paidBy: req.user.userId,
    });

    if (!updated.length) {
      return fail(res, 404, "No approved expenses found to update");
    }

    await notifyPayoutUpdates(updated, payout_status, payout_reference);
    return ok(res, 200, { count: updated.length, expenses: updated });
  } catch (error) {
    return fail(res, 500, error.message || "Failed to process batch payout");
  }
}

export async function updateExpense(req, res) {
  try {
    const { id } = req.params;
    const existing = await expensesModel.findExpenseForCompany(
      id,
      req.user.companyId,
      pool,
    );
    if (!existing) {
      return fail(res, 404, "Expense not found");
    }
    if (existing.user_id !== req.user.userId) {
      return fail(res, 403, "You can only edit your own expenses");
    }
    if (!["draft", "rejected"].includes(String(existing.status).toLowerCase())) {
      return fail(res, 400, "Only draft or rejected expenses can be edited");
    }

    const {
      amount,
      currency,
      category,
      vendor,
      description,
      date,
      receipt_url,
      gst,
      invoice_number,
      payment_method,
    } = req.body || {};

    const nextAmount = amount !== undefined ? Number(amount) : Number(existing.amount);
    const nextCurrency = currency ? String(currency).toUpperCase() : existing.currency;
    const company = await expensesModel.findCompanyBaseCurrency(req.user.companyId, pool);
    const conversion = await convertUsingExchangeRateApi(
      nextAmount,
      nextCurrency,
      company?.currency || existing.base_currency,
    );

    const updated = await expensesModel.updateExpenseFields(id, req.user.companyId, {
      amount: nextAmount,
      currency: nextCurrency,
      convertedAmount: conversion.convertedAmount,
      baseCurrency: String(company?.currency || existing.base_currency).toUpperCase(),
      category,
      vendor,
      description,
      receiptUrl: receipt_url,
      gst,
      invoiceNumber: invoice_number,
      paymentMethod: payment_method,
      submittedAt: date || undefined,
    });

    return ok(res, 200, updated);
  } catch (error) {
    return fail(res, 500, error.message || "Failed to update expense");
  }
}

export async function resubmitExpense(req, res) {
  try {
    const { id } = req.params;
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const existing = await expensesModel.findExpenseForCompany(
        id,
        req.user.companyId,
        client,
      );
      if (!existing) {
        await client.query("ROLLBACK");
        return fail(res, 404, "Expense not found");
      }
      if (existing.user_id !== req.user.userId) {
        await client.query("ROLLBACK");
        return fail(res, 403, "You can only resubmit your own expenses");
      }
      if (!["draft", "rejected"].includes(String(existing.status).toLowerCase())) {
        await client.query("ROLLBACK");
        return fail(res, 400, "Only draft or rejected expenses can be resubmitted");
      }

      const {
        amount,
        currency,
        category,
        vendor,
        description,
        date,
        receipt_url,
        gst,
        invoice_number,
        payment_method,
      } = req.body || {};

      const nextAmount = amount !== undefined ? Number(amount) : Number(existing.amount);
      if (!nextAmount || nextAmount <= 0) {
        await client.query("ROLLBACK");
        return fail(res, 400, "Amount must be greater than zero to submit");
      }

      const nextCurrency = currency ? String(currency).toUpperCase() : existing.currency;
      const company = await expensesModel.findCompanyBaseCurrency(req.user.companyId, client);
      const conversion = await convertUsingExchangeRateApi(
        nextAmount,
        nextCurrency,
        company?.currency || existing.base_currency,
      );

      const nextCategory = category || existing.category;
      const nextVendor = vendor !== undefined ? vendor : existing.vendor;
      const nextReceiptUrl =
        receipt_url !== undefined ? receipt_url : existing.receipt_url;
      const nextSubmittedAt = date || existing.submitted_at;

      const policyResult = await evaluateExpensePolicy(
        {
          expenseId: id,
          userId: req.user.userId,
          companyId: req.user.companyId,
          amount: nextAmount,
          convertedAmount: conversion.convertedAmount,
          category: nextCategory,
          vendor: nextVendor,
          receiptUrl: nextReceiptUrl,
          submittedAt: nextSubmittedAt,
        },
        client,
      );

      await expensesModel.updateExpenseFields(
        id,
        req.user.companyId,
        {
          amount: nextAmount,
          currency: nextCurrency,
          convertedAmount: conversion.convertedAmount,
          baseCurrency: String(company?.currency || existing.base_currency).toUpperCase(),
          category,
          vendor,
          description,
          receiptUrl: receipt_url,
          gst,
          invoiceNumber: invoice_number,
          paymentMethod: payment_method,
          submittedAt: date || undefined,
          status: "pending",
          policyFlags: policyResult.policyFlags,
          duplicateOf: policyResult.duplicateOf,
          riskLevel: policyResult.riskLevel,
        },
        client,
      );

      await expensesModel.archiveStepsForExpense(id, client);
      await initializeApprovalSteps(id, req.user.companyId, client);

      await client.query("COMMIT");

      const updated = await expensesModel.getExpenseWithSteps(id);
      const submitter = await expensesModel.findUserById(req.user.userId, pool);
      const pendingApprovers = await getPendingApprovers(id, pool);

      for (const approver of pendingApprovers) {
        await safeNotify({
          userId: approver.id,
          title: "Resubmitted expense pending your approval",
          body: `${submitter?.name || "An employee"} resubmitted a ${updated.category} expense for ${updated.currency} ${updated.amount}.`,
          expenseId: id,
          type: "approval_requested",
        });
      }

      return ok(res, 200, updated);
    } catch (error) {
      await client.query("ROLLBACK");
      return fail(res, 500, error.message || "Failed to resubmit expense");
    } finally {
      client.release();
    }
  } catch (error) {
    return fail(res, 500, error.message || "Failed to resubmit expense");
  }
}
