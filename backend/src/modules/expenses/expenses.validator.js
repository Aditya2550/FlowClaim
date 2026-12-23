import { z } from "zod";

const ALLOWED_CATEGORIES = ["Travel", "Food", "Office", "Other"];

const confidenceSchema = z.object({
  vendor: z.number().min(0).max(1),
  amount: z.number().min(0).max(1),
  currency: z.number().min(0).max(1),
  date: z.number().min(0).max(1),
  category: z.number().min(0).max(1),
});

export const ocrResponseSchema = z.object({
  vendor: z.string().nullable(),
  amount: z.number().positive().nullable(),
  currency: z.string().length(3).nullable(),
  date: z.string().nullable(),
  category: z.enum(ALLOWED_CATEGORIES).nullable(),
  gst: z.number().nullable(),
  invoiceNumber: z.string().nullable(),
  paymentMethod: z.string().nullable(),
  confidence: confidenceSchema,
});

const receiptUrlSchema = z
  .string()
  .refine(
    (val) =>
      val.startsWith("/uploads/") ||
      val.startsWith("http://") ||
      val.startsWith("https://"),
    { message: "Invalid receipt URL" },
  )
  .nullable()
  .optional();

export const createExpenseSchema = z.object({
  body: z.object({
    amount: z.number().nonnegative(),
    currency: z.string().min(3).max(3),
    category: z.enum(ALLOWED_CATEGORIES),
    vendor: z.string().optional(),
    description: z.string().optional(),
    date: z.string().nullable().optional(),
    receipt_url: receiptUrlSchema,
    gst: z.number().nullable().optional(),
    invoice_number: z.string().nullable().optional(),
    payment_method: z.string().nullable().optional(),
    status: z.enum(["pending", "draft"]).optional(),
  }),
});

export const updateExpenseSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    amount: z.number().nonnegative().optional(),
    currency: z.string().min(3).max(3).optional(),
    category: z.enum(ALLOWED_CATEGORIES).optional(),
    vendor: z.string().optional(),
    description: z.string().optional(),
    date: z.string().nullable().optional(),
    receipt_url: receiptUrlSchema,
    gst: z.number().nullable().optional(),
    invoice_number: z.string().nullable().optional(),
    payment_method: z.string().nullable().optional(),
  }),
});

export const resubmitExpenseSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    amount: z.number().positive().optional(),
    currency: z.string().min(3).max(3).optional(),
    category: z.enum(ALLOWED_CATEGORIES).optional(),
    vendor: z.string().optional(),
    description: z.string().optional(),
    date: z.string().nullable().optional(),
    receipt_url: receiptUrlSchema,
    gst: z.number().nullable().optional(),
    invoice_number: z.string().nullable().optional(),
    payment_method: z.string().nullable().optional(),
  }),
});

export const approveRejectSchema = z.object({
  body: z.object({
    comment: z.string().optional(),
  }),
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const listExpensesQuerySchema = z.object({
  query: z.object({
    status: z.enum(["pending", "approved", "rejected", "draft"]).optional(),
  }),
});

export const payExpenseSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    payout_status: z.enum(["scheduled", "paid"]).default("paid"),
    payout_reference: z.string().trim().max(120).nullable().optional(),
    paid_at: z.string().nullable().optional(),
  }),
});

export const batchPaySchema = z.object({
  body: z.object({
    expense_ids: z.array(z.string().uuid()).min(1),
    payout_status: z.enum(["scheduled", "paid"]).default("paid"),
    payout_reference: z.string().trim().max(120).nullable().optional(),
    paid_at: z.string().nullable().optional(),
  }),
});
