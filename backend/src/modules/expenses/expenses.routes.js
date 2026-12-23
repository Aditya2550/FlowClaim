import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { authorize } from "../../middleware/authorize.js";
import { validateRequest } from "../../middleware/validateRequest.js";
import {
  createExpenseSchema,
  approveRejectSchema,
  listExpensesQuerySchema,
  payExpenseSchema,
  batchPaySchema,
  updateExpenseSchema,
  resubmitExpenseSchema,
} from "./expenses.validator.js";
import {
  approveExpense,
  batchPayExpenses,
  createExpense,
  getExpenseApprovalStatus,
  listExpenses,
  listPayouts,
  listPendingForApprover,
  parseReceipt,
  payExpense,
  rejectExpense,
  resubmitExpense,
  updateExpense,
  uploadReceipt,
  uploadReceiptMiddleware,
} from "./expenses.controller.js";

function handleUpload(req, res, next) {
  uploadReceiptMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next();
  });
}

const router = Router();
router.use(authenticate);

router.post(
  "/",
  authorize("employee", "manager", "admin", "director", "finance"),
  validateRequest(createExpenseSchema),
  createExpense,
);
router.put(
  "/:id",
  authorize("employee", "manager", "admin", "director", "finance"),
  validateRequest(updateExpenseSchema),
  updateExpense,
);
router.post(
  "/:id/resubmit",
  authorize("employee", "manager", "admin", "director", "finance"),
  validateRequest(resubmitExpenseSchema),
  resubmitExpense,
);
router.get(
  "/",
  authorize("employee", "manager", "admin", "director", "finance"),
  validateRequest(listExpensesQuerySchema),
  listExpenses,
);
router.get(
  "/pending",
  authorize("manager", "admin", "director", "finance"),
  listPendingForApprover,
);
router.get(
  "/payouts",
  authorize("finance", "admin"),
  listPayouts,
);
router.patch(
  "/payouts/batch",
  authorize("finance", "admin"),
  validateRequest(batchPaySchema),
  batchPayExpenses,
);
router.patch(
  "/:id/pay",
  authorize("finance", "admin"),
  validateRequest(payExpenseSchema),
  payExpense,
);
router.get(
  "/:id/approval-status",
  authorize("employee", "manager", "admin", "director", "finance"),
  getExpenseApprovalStatus,
);
router.patch(
  "/:id/approve",
  authorize("manager", "finance", "director", "admin"),
  validateRequest(approveRejectSchema),
  approveExpense,
);
router.patch(
  "/:id/reject",
  authorize("manager", "finance", "director", "admin"),
  validateRequest(approveRejectSchema),
  rejectExpense,
);
router.post(
  "/receipt",
  authorize("employee", "manager", "admin", "director", "finance"),
  handleUpload,
  uploadReceipt,
);
router.post(
  "/ocr",
  authorize("employee", "manager", "admin", "director", "finance"),
  handleUpload,
  parseReceipt,
);

export default router;
