import { useCallback, useEffect, useMemo, useState } from "react";
import { getExpenses } from "../../../api/expenseService.js";
import ApprovalStepper from "../../approval/components/ApprovalStepper.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import ReceiptPreviewModal from "../../../components/ui/ReceiptPreviewModal.jsx";
import ExpenseForm from "./ExpenseForm.jsx";
import { exportExpensesToCsv } from "../../../utils/csvExport.js";
import { Filter, Download, Eye, Pencil, Search } from "lucide-react";

const CATEGORY_TAGS = {
  Office: { bg: "bg-emerald-50 text-emerald-700" },
  Food: { bg: "bg-amber-50 text-amber-700" },
  Other: { bg: "bg-cyan-50 text-cyan-700" },
  Travel: { bg: "bg-blue-50 text-blue-700" },
};

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleDateString();
}

function toSteps(rawSteps = []) {
  return rawSteps.map((step) => ({
    step: step.sequence,
    role: `Approver ${step.sequence}`,
    name: step.comment || "Awaiting decision",
    status: String(step.status || "pending").toUpperCase(),
  }));
}

export default function ExpenseList({ refreshKey = 0 }) {
  const [showAll, setShowAll] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [localRefresh, setLocalRefresh] = useState(0);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchExpenses = useCallback(() => {
    let active = true;
    setLoading(true);
    setError("");

    getExpenses()
      .then((rows) => {
        if (!active) return;
        setItems(Array.isArray(rows) ? rows : []);
      })
      .catch((err) => {
        if (!active) return;
        const msg =
          err?.response?.data?.error ||
          err?.response?.data?.message ||
          (typeof err?.response?.data === "string" ? err.response.data : "") ||
          err?.message ||
          "Failed to load expenses";
        setError(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return fetchExpenses();
  }, [fetchExpenses, refreshKey, localRefresh]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (
        statusFilter !== "all" &&
        String(item.status || "pending").toLowerCase() !== statusFilter
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [item.vendor, item.description, item.category, item.id]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, categoryFilter, statusFilter, searchQuery]);

  const hasActiveFilter =
    categoryFilter !== "all" || statusFilter !== "all" || Boolean(searchQuery);

  const visibleItems = useMemo(
    () => (showAll || hasActiveFilter ? filteredItems : filteredItems.slice(0, 5)),
    [filteredItems, showAll, hasActiveFilter],
  );
  const remaining = Math.max(filteredItems.length - visibleItems.length, 0);

  return (
    <div className="ethereal-card !p-0 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-manrope font-bold text-lg text-forest-900">
            Expense Ledger
          </h2>
          {hasActiveFilter && (
            <p className="text-xs text-surface-500 mt-0.5 tabular-nums">
              Showing {filteredItems.length} of {items.length} records
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            aria-expanded={showFilters}
            aria-label="Filter expenses"
            className={`p-2.5 rounded-xl transition-colors ${
              showFilters || hasActiveFilter
                ? "bg-forest-50 text-forest-700"
                : "hover:bg-surface-100 text-surface-400"
            }`}
          >
            <Filter className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={filteredItems.length === 0}
            aria-label="Export expenses to CSV"
            title="Export filtered expenses to CSV"
            className="p-2.5 rounded-xl hover:bg-surface-100 transition-colors text-surface-500 hover:text-forest-700 disabled:opacity-40"
            onClick={() =>
              exportExpensesToCsv(filteredItems, "flowclaim-expenses")
            }
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Collapsible Filter Bar */}
      {showFilters && (
        <div className="px-6 pb-4 flex flex-wrap items-center gap-2.5 border-b border-surface-200">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search vendor or description..."
              className="w-full bg-surface-100 rounded-lg pl-8 pr-3 py-2 text-xs text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-forest-500/20"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="bg-surface-100 rounded-lg px-3 py-2 text-xs text-forest-900 outline-none"
          >
            <option value="all">All categories</option>
            <option value="Travel">Travel</option>
            <option value="Food">Food</option>
            <option value="Office">Office</option>
            <option value="Other">Other</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="bg-surface-100 rounded-lg px-3 py-2 text-xs text-forest-900 outline-none"
          >
            <option value="all">All statuses</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter("all");
                setStatusFilter("all");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-forest-700 hover:underline px-2"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {/* Responsive Table Wrapper */}
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Column Headers */}
          <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr] px-6 py-3 bg-surface-100/70 border-y border-surface-200">
            <span className="text-xs font-medium text-surface-500">Details</span>
            <span className="text-xs font-medium text-surface-500">Category</span>
            <span className="text-xs font-medium text-surface-500">Status</span>
            <span className="text-xs font-medium text-surface-500 text-right">
              Amount
            </span>
          </div>

          {/* Rows */}
          {loading && (
            <div className="px-6 py-10 text-sm text-surface-500">
              Loading expenses...
            </div>
          )}

          {!loading && error && (
            <div className="px-6 py-10 text-sm text-red-600">{error}</div>
          )}

          {!loading && !error && visibleItems.length === 0 && (
            <div className="px-6 py-10 text-center text-sm text-surface-500">
              {items.length === 0
                ? "No expenses logged yet."
                : "No expenses match the selected filters."}
            </div>
          )}

          {!loading && !error && visibleItems.length > 0 && (
            <div className="divide-y divide-surface-200">
              {visibleItems.map((expense) => {
                const catStyle =
                  CATEGORY_TAGS[expense.category] || CATEGORY_TAGS.Other;
                const amount = Number(
                  expense.converted_amount || expense.amount || 0,
                );
                const currency =
                  expense.base_currency || expense.currency || "USD";
                const stepper = toSteps(expense.approval_steps || []);

                return (
                  <div
                    key={expense.id}
                    className="grid grid-cols-[2fr_1fr_1.5fr_1fr] items-center px-6 py-4 bg-white transition-colors hover:bg-surface-100/50"
                  >
                    {/* Details */}
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center gap-2">
                        <p className="font-manrope font-semibold text-sm text-forest-900 truncate">
                          {expense.vendor || expense.description || "Expense"}
                        </p>
                        {expense.receipt_url && (
                          <button
                            type="button"
                            onClick={() =>
                              setReceiptPreview({
                                url: expense.receipt_url,
                                title: `${expense.vendor || "Expense"} — Receipt`,
                              })
                            }
                            aria-label="Preview receipt"
                            title="Preview receipt"
                            className="p-1 rounded-md text-forest-700 hover:bg-forest-50 transition-colors shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-surface-500 mt-0.5 tabular-nums">
                        {formatDate(expense.submitted_at)} · #
                        {String(expense.id || "").slice(0, 8)}
                      </p>
                    </div>

                    {/* Category Badge */}
                    <div>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-md ${catStyle.bg}`}
                      >
                        {expense.category}
                      </span>
                    </div>

                    {/* Mini Stepper */}
                    <div className="flex items-center gap-3">
                      <ApprovalStepper steps={stepper} variant="mini" />
                      <div>
                        <span className="text-xs font-medium text-surface-500 capitalize block">
                          {expense.status === "approved" &&
                          expense.payout_status === "paid"
                            ? "Paid"
                            : expense.status === "approved" &&
                                expense.payout_status === "scheduled"
                              ? "Scheduled"
                              : String(expense.status || "pending").replace(/_/g, " ")}
                        </span>
                        {expense.payout_reference && (
                          <span className="text-[11px] font-mono text-slate-400">
                            #{expense.payout_reference}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Amount & Edit/Resubmit */}
                    <div className="flex items-center justify-end gap-2">
                      {["draft", "rejected"].includes(
                        String(expense.status || "").toLowerCase(),
                      ) && (
                        <button
                          type="button"
                          onClick={() => setEditingExpense(expense)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-forest-50 text-forest-700 hover:bg-forest-100 transition-colors"
                          title={
                            expense.status === "rejected"
                              ? "Edit & resubmit"
                              : "Edit draft"
                          }
                        >
                          <Pencil className="w-3 h-3" />
                          {expense.status === "rejected" ? "Resubmit" : "Edit"}
                        </button>
                      )}
                      <p className="font-manrope font-semibold text-sm text-forest-900 text-right tabular-nums">
                        {currency}{" "}
                        {amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Show More */}
      {!loading && !error && !showAll && remaining > 0 && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="w-full py-3.5 text-center text-xs font-semibold text-surface-500 hover:text-forest-700 hover:bg-surface-100/60 border-t border-surface-200 transition-colors"
        >
          Show {remaining} more records
        </button>
      )}

      <ReceiptPreviewModal
        open={!!receiptPreview}
        receiptUrl={receiptPreview?.url}
        title={receiptPreview?.title}
        onClose={() => setReceiptPreview(null)}
      />

      <Modal
        open={Boolean(editingExpense)}
        onClose={() => setEditingExpense(null)}
        title={
          editingExpense?.status === "rejected"
            ? "Edit & Resubmit Expense"
            : "Edit Draft Expense"
        }
        size="lg"
      >
        <ExpenseForm
          editingExpense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSubmitted={() => setLocalRefresh((n) => n + 1)}
        />
      </Modal>
    </div>
  );
}
