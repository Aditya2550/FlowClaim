import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { approveExpense, rejectExpense } from "../../../api/expenseService.js";
import { getPending } from "../../../api/approvalService.js";
import { useSocket } from "../../../hooks/useSocket.js";
import {
  CheckCircle2,
  X,
  Plane,
  Building,
  Monitor,
  Car,
  Sparkles,
  Filter,
  FileText,
  Eye,
  Search,
} from "lucide-react";
import Button from "../../../components/ui/Button.jsx";
import ReceiptPreviewModal from "../../../components/ui/ReceiptPreviewModal.jsx";
import RejectModal from "./RejectModal.jsx";
import { isPdfReceipt, resolveReceiptUrl } from "../../../utils/receiptUrl.js";

const MERCHANT_ICONS = {
  Plane: Plane,
  Building: Building,
  Monitor: Monitor,
  Car: Car,
};

export default function ApprovalQueue() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);
  const [notice, setNotice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [receiptPreview, setReceiptPreview] = useState(null);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          item.vendor,
          item.description,
          item.category,
          item.employee_name,
          item.employee?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, categoryFilter, searchQuery]);

  const loadPending = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await getPending();
      setItems(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load approval queue",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  useEffect(() => {
    if (loading) return;
    const targetExpenseId = searchParams.get("expense");
    if (!targetExpenseId) return;

    const matched = items.some((item) => item.id === targetExpenseId);
    if (matched) {
      setHighlightedId(targetExpenseId);
      setTimeout(() => {
        const el = document.getElementById(`expense-card-${targetExpenseId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 100);
      const timer = setTimeout(() => {
        setHighlightedId(null);
      }, 3000);

      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("expense");
          return next;
        },
        { replace: true },
      );
      return () => clearTimeout(timer);
    } else {
      // Instead of leaving the approver on an empty queue, automatically navigate to Approved / Rejected history tab!
      navigate(
        `/approval-history?expense=${targetExpenseId}&notice=actioned`,
        { replace: true },
      );
    }
  }, [loading, items, searchParams, setSearchParams, navigate]);

  useSocket({
    onApprovalUpdate: () => {
      loadPending();
    },
  });

  async function handleApprove(id) {
    setActionLoadingId(id);
    try {
      await approveExpense(id, { comment: "Approved via manager queue" });
      await loadPending();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to approve expense",
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleReject(id, reason) {
    setActionLoadingId(id);
    try {
      await rejectExpense(id, { comment: reason });
      setRejectTarget(null);
      await loadPending();
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to reject expense",
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  function displayName(item) {
    return item.employee_name || item.employee?.name || "Employee";
  }

  function displayRole(item) {
    return item.employee_role || item.employee?.role || "employee";
  }

  function displayAmount(item) {
    const original = Number(item.amount || 0);
    const converted = Number(item.converted_amount || original);
    return {
      original,
      converted,
      sourceCurrency: item.currency || "USD",
      companyCurrency: item.base_currency || "USD",
    };
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-manrope font-bold text-lg text-forest-900">
          Pending Queue ({filteredItems.length}
          {filteredItems.length !== items.length ? ` of ${items.length}` : ""})
        </h2>
        <button
          type="button"
          onClick={() => setShowFilters((prev) => !prev)}
          aria-expanded={showFilters}
          aria-label="Toggle queue filters"
          className={`p-2.5 rounded-xl transition-colors ${
            showFilters || categoryFilter !== "all" || searchQuery
              ? "bg-forest-50 text-forest-700"
              : "hover:bg-surface-100 text-surface-400"
          }`}
        >
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {showFilters && (
        <div className="mb-4 p-4 rounded-2xl bg-white border border-surface-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee, vendor, description..."
              className="w-full bg-surface-100 rounded-xl pl-9 pr-3 py-2 text-xs text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-forest-500/20"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="bg-surface-100 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 outline-none focus:ring-2 focus:ring-forest-500/20"
          >
            <option value="all">All categories</option>
            <option value="Travel">Travel</option>
            <option value="Food">Food</option>
            <option value="Office">Office</option>
            <option value="Other">Other</option>
          </select>
          {(categoryFilter !== "all" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter("all");
                setSearchQuery("");
              }}
              className="text-xs font-semibold text-forest-700 hover:underline px-2"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {notice && (
        <div className="mb-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center justify-between animate-fade-in shadow-sm">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-amber-600 hover:text-amber-800 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Queue Items */}
      <div className="space-y-4">
        {loading && (
          <div className="ethereal-card text-center py-12">
            <p className="text-surface-400 text-sm">Loading pending items...</p>
          </div>
        )}

        {!loading && error && (
          <div className="ethereal-card text-center py-12">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {!loading &&
          !error &&
          filteredItems.map((item) => {
            const MerchantIcon = MERCHANT_ICONS[item.merchantIcon] || Plane;
            const amounts = displayAmount(item);
            const riskLevel = String(item.risk_level || "LOW").toUpperCase();
            const riskColor =
              riskLevel === "LOW"
                ? "text-emerald-600"
                : riskLevel === "MEDIUM"
                  ? "text-amber-500"
                  : "text-red-500";

            const isHighlighted = highlightedId === item.id;

            return (
              <div
                key={item.id}
                id={`expense-card-${item.id}`}
                className={`relative bg-white rounded-3xl p-6 sm:p-8 border shadow-sm hover:shadow-xl hover:shadow-emerald-500/5 hover:border-emerald-200 transition-all duration-300 group animate-slide-up overflow-hidden ${
                  isHighlighted
                    ? "ring-2 ring-forest-500 bg-forest-50/40 border-forest-300"
                    : "border-surface-200"
                }`}
              >
                {/* Top Row: Employee + ID */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-forest-500 to-emerald-600 shadow-md flex items-center justify-center text-white font-manrope font-bold text-sm ring-2 ring-white">
                      {displayName(item)
                        .split(" ")
                        .map((w) => w[0])
                        .join("")}
                    </div>
                    <div>
                      <p className="font-manrope font-bold text-sm text-forest-900">
                        {displayName(item)}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-neon-700">
                        {displayRole(item)}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-forest-700 bg-emerald-50 px-3 py-1.5 rounded-lg font-mono font-medium border border-emerald-100">
                    ID: #{String(item.id).slice(0, 8)}
                  </span>
                </div>

                {/* Details + Side-by-Side Receipt Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-5">
                  <div className={item.receipt_url ? "lg:col-span-8" : "lg:col-span-12"}>
                    {/* Merchant & Purpose */}
                    <div className="mb-5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-surface-500 mb-2">
                        Merchant &amp; Purpose
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-surface-100">
                          <MerchantIcon className="w-5 h-5 text-forest-500" />
                        </div>
                        <div>
                          <p className="font-manrope font-semibold text-forest-900">
                            {item.vendor || "Expense"}
                          </p>
                          {item.description && (
                            <p className="text-xs text-surface-500 mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Currency Display */}
                    <div className="grid grid-cols-2 gap-4 mb-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-surface-500 mb-1">
                          Original Currency
                        </p>
                        <p className="font-manrope font-bold text-2xl text-forest-900 tabular-nums">
                          {amounts.sourceCurrency}{" "}
                          {amounts.original.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-neon-700 mb-1">
                          Company Currency
                        </p>
                        <p className="font-manrope font-bold text-2xl text-forest-900 tabular-nums">
                          {amounts.companyCurrency}{" "}
                          {amounts.converted.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Risk Level & Policy Flags */}
                    <div className="bg-gradient-to-r from-surface-50 to-white border border-surface-100 rounded-2xl p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-forest-500" />
                          <p className="text-[10px] font-bold uppercase tracking-wider text-surface-500">
                            Risk &amp; Policy Check
                          </p>
                        </div>
                        <span className={`text-xs font-bold ${riskColor}`}>
                          {riskLevel} RISK
                        </span>
                      </div>

                      {Array.isArray(item.policy_flags) &&
                      item.policy_flags.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.policy_flags.map((flag, idx) => {
                            const isDup = flag.code === "POSSIBLE_DUPLICATE";
                            return isDup && flag.duplicate_id ? (
                              <Link
                                key={`${flag.code}-${idx}`}
                                to={`/approval-history?expense=${flag.duplicate_id}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors"
                              >
                                {flag.label}
                              </Link>
                            ) : (
                              <span
                                key={`${flag.code}-${idx}`}
                                className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200"
                              >
                                {flag.label}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-xs text-surface-500">
                          No policy violations or duplicate matches detected
                        </p>
                      )}
                    </div>
                  </div>

                  {item.receipt_url && (
                    <div className="lg:col-span-4 flex flex-col">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-surface-500 mb-2">
                        Attached Receipt
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setReceiptPreview({
                            url: item.receipt_url,
                            title: `${item.vendor || "Expense"} — Receipt`,
                          })
                        }
                        className="group/rcpt relative flex-1 min-h-[160px] rounded-2xl border border-surface-200 bg-surface-100 overflow-hidden flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                      >
                        {isPdfReceipt(item.receipt_url) ? (
                          <div className="flex flex-col items-center gap-2 text-forest-700 p-4">
                            <FileText className="w-8 h-8" />
                            <span className="text-xs font-semibold">View PDF Receipt</span>
                          </div>
                        ) : (
                          <img
                            src={resolveReceiptUrl(item.receipt_url)}
                            alt={`${item.vendor || "Expense"} receipt`}
                            className="w-full h-44 object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-forest-950/40 opacity-0 group-hover/rcpt:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="inline-flex items-center gap-1.5 bg-white text-forest-900 text-xs font-semibold px-3 py-1.5 rounded-lg shadow">
                            <Eye className="w-3.5 h-3.5" />
                            Inspect receipt
                          </span>
                        </div>
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 pt-2 border-t border-surface-100 mt-2">
                  <button
                    type="button"
                    disabled={actionLoadingId === item.id}
                    onClick={() => setRejectTarget(item)}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 font-semibold rounded-xl px-6 py-3.5 hover:bg-red-100 transition-colors text-sm active:scale-95 disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    Reject
                  </button>
                  <Button
                    onClick={() => handleApprove(item.id)}
                    loading={actionLoadingId === item.id}
                    className="flex-1 !py-3.5"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Approve
                  </Button>
                </div>
              </div>
            );
          })}

        {!loading && !error && filteredItems.length === 0 && (
          <div className="ethereal-card text-center py-12">
            <p className="text-surface-400 text-sm">
              {items.length === 0
                ? "All caught up. No pending items."
                : "No pending items match your current filters."}
            </p>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      <RejectModal
        open={!!rejectTarget}
        expense={rejectTarget}
        onClose={() => setRejectTarget(null)}
        onReject={(reason) => handleReject(rejectTarget?.id, reason)}
      />

      {/* Receipt Preview Modal */}
      <ReceiptPreviewModal
        open={!!receiptPreview}
        receiptUrl={receiptPreview?.url}
        title={receiptPreview?.title}
        onClose={() => setReceiptPreview(null)}
      />
    </div>
  );
}
