import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CalendarClock,
  CheckCircle2,
  Download,
  Search,
  Wallet,
} from "lucide-react";
import {
  batchPayExpenses,
  getPayouts,
  payExpense,
} from "../api/expenseService.js";
import { useNotifications } from "../context/NotificationContext.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import StatCard from "../components/ui/StatCard.jsx";
import { SkeletonRow, SkeletonStatCard } from "../components/ui/Skeleton.jsx";
import { exportExpensesToCsv } from "../utils/csvExport.js";

const PAYOUT_BADGE = {
  unpaid: "bg-amber-50 text-amber-700 border border-amber-200",
  scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
};

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString();
}

export default function PayoutsPage() {
  const { push } = useNotifications();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  // Payout modal (single or batch)
  const [modalTargets, setModalTargets] = useState([]);
  const [payoutStatus, setPayoutStatus] = useState("paid");
  const [payoutRef, setPayoutRef] = useState("");
  const [paidDate, setPaidDate] = useState(new Date().toISOString().split("T")[0]);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadPayouts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await getPayouts("all");
      setItems(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load payouts",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayouts();
  }, [loadPayouts]);

  const stats = useMemo(() => {
    let unpaidTotal = 0;
    let unpaidCount = 0;
    let scheduledTotal = 0;
    let scheduledCount = 0;
    let paidTotal = 0;
    let paidCount = 0;

    for (const item of items) {
      const amt = Number(item.converted_amount || item.amount || 0);
      const st = String(item.payout_status || "unpaid").toLowerCase();
      if (st === "paid") {
        paidTotal += amt;
        paidCount += 1;
      } else if (st === "scheduled") {
        scheduledTotal += amt;
        scheduledCount += 1;
      } else {
        unpaidTotal += amt;
        unpaidCount += 1;
      }
    }

    const currency = items[0]?.base_currency || items[0]?.currency || "";
    return {
      unpaidTotal,
      unpaidCount,
      scheduledTotal,
      scheduledCount,
      paidTotal,
      paidCount,
      currency,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const st = String(item.payout_status || "unpaid").toLowerCase();
      if (statusFilter !== "all" && st !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [
          item.employee_name,
          item.employee_email,
          item.vendor,
          item.payout_reference,
          item.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, statusFilter, searchQuery]);

  const selectableFiltered = useMemo(
    () =>
      filteredItems.filter(
        (i) => String(i.payout_status || "unpaid").toLowerCase() !== "paid",
      ),
    [filteredItems],
  );

  function toggleSelect(id) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleSelectAll() {
    if (selectedIds.length === selectableFiltered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(selectableFiltered.map((i) => i.id));
    }
  }

  function openPayoutModal(targets, defaultStatus = "paid") {
    setModalTargets(targets);
    setPayoutStatus(defaultStatus);
    setPayoutRef("");
    setPaidDate(new Date().toISOString().split("T")[0]);
    setModalError("");
  }

  async function handleConfirmPayout(e) {
    e.preventDefault();
    if (!modalTargets.length) return;
    if (payoutStatus === "paid" && !payoutRef.trim()) {
      return setModalError("Bank / UTR reference ID is required to mark as paid");
    }

    setSubmitting(true);
    setModalError("");
    try {
      const payload = {
        payout_status: payoutStatus,
        payout_reference: payoutRef.trim() || null,
        paid_at: payoutStatus === "paid" ? paidDate : null,
      };

      if (modalTargets.length === 1) {
        await payExpense(modalTargets[0].id, payload);
      } else {
        await batchPayExpenses({
          expense_ids: modalTargets.map((t) => t.id),
          ...payload,
        });
      }

      await loadPayouts();
      setSelectedIds([]);
      setModalTargets([]);
      push({
        type: "expense_success",
        title:
          payoutStatus === "paid"
            ? `Marked ${modalTargets.length} ${modalTargets.length === 1 ? "claim" : "claims"} as paid`
            : `Scheduled ${modalTargets.length} ${modalTargets.length === 1 ? "claim" : "claims"}`,
      });
    } catch (err) {
      setModalError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to update payout status",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-manrope font-bold text-2xl text-forest-900">
            Finance Payouts
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Settle approved reimbursements, record UTR/bank references, and notify employees
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {selectedIds.length > 0 && (
            <Button
              onClick={() =>
                openPayoutModal(
                  items.filter((i) => selectedIds.includes(i.id)),
                  "paid",
                )
              }
            >
              <Banknote className="w-4 h-4" />
              Mark {selectedIds.length} Paid
            </Button>
          )}
          <Button
            variant="outline"
            disabled={filteredItems.length === 0}
            onClick={() => exportExpensesToCsv(filteredItems, "flowclaim-payouts")}
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <SkeletonStatCard />
            <SkeletonStatCard />
            <SkeletonStatCard />
          </>
        ) : (
          <>
            <StatCard
              title="Awaiting Payout"
              value={`${stats.currency ? `${stats.currency} ` : ""}${stats.unpaidTotal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}
              subtitle={`${stats.unpaidCount} approved unpaid`}
              icon={Wallet}
              accent="amber"
            />
            <StatCard
              title="Scheduled"
              value={`${stats.currency ? `${stats.currency} ` : ""}${stats.scheduledTotal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}
              subtitle={`${stats.scheduledCount} queued for transfer`}
              icon={CalendarClock}
              accent="blue"
            />
            <StatCard
              title="Settled / Paid"
              value={`${stats.currency ? `${stats.currency} ` : ""}${stats.paidTotal.toLocaleString("en-US", { maximumFractionDigits: 2 })}`}
              subtitle={`${stats.paidCount} completed payouts`}
              icon={CheckCircle2}
              accent="emerald"
            />
          </>
        )}
      </div>

      {error && (
        <div role="alert" className="ethereal-card text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Filter Tabs & Search */}
      <div className="ethereal-card !p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 bg-surface-100 p-1 rounded-xl">
          {[
            { id: "all", label: `All (${items.length})` },
            { id: "unpaid", label: `Unpaid (${stats.unpaidCount})` },
            { id: "scheduled", label: `Scheduled (${stats.scheduledCount})` },
            { id: "paid", label: `Paid (${stats.paidCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStatusFilter(tab.id);
                setSelectedIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === tab.id
                  ? "bg-white text-forest-900 shadow-xs"
                  : "text-slate-500 hover:text-forest-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee, vendor, UTR..."
            className="w-full bg-surface-100 rounded-xl pl-9 pr-3 py-2 text-xs text-forest-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-forest-500/20"
          />
        </div>
      </div>

      {/* Payouts Table */}
      <div className="ethereal-card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-100/70">
                <th scope="col" className="px-4 py-3 text-left w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all unpaid or scheduled claims"
                    checked={
                      selectableFiltered.length > 0 &&
                      selectedIds.length === selectableFiltered.length
                    }
                    onChange={toggleSelectAll}
                    disabled={selectableFiltered.length === 0}
                    className="rounded border-surface-300 accent-forest-600"
                  />
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Employee
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Expense
                </th>
                <th scope="col" className="text-right text-xs font-medium text-slate-500 px-4 py-3">
                  Amount
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Payout Status
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Reference / Paid Date
                </th>
                <th scope="col" className="text-right text-xs font-medium text-slate-500 px-5 py-3">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {loading ? (
                <tr>
                  <td colSpan={7}>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No approved claims in this view
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const st = String(item.payout_status || "unpaid").toLowerCase();
                  const isPaid = st === "paid";
                  const amount = Number(item.converted_amount || item.amount || 0);
                  const currency = item.base_currency || item.currency || "USD";

                  return (
                    <tr
                      key={item.id}
                      className="bg-white transition-colors hover:bg-surface-100/50"
                    >
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.vendor || "claim"}`}
                          checked={selectedIds.includes(item.id)}
                          disabled={isPaid}
                          onChange={() => toggleSelect(item.id)}
                          className="rounded border-surface-300 accent-forest-600 disabled:opacity-30"
                        />
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-semibold text-forest-900">
                          {item.employee_name || "Employee"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {item.employee_department || item.employee_email || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-medium text-forest-900">
                          {item.vendor || item.description || "Expense"}
                        </p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {item.category} · {formatDate(item.submitted_at)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-right font-manrope font-semibold text-sm text-forest-900 tabular-nums">
                        {currency}{" "}
                        {amount.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium capitalize ${
                            PAYOUT_BADGE[st] || PAYOUT_BADGE.unpaid
                          }`}
                        >
                          {st}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 tabular-nums">
                        {item.payout_reference ? (
                          <span className="font-mono font-semibold text-forest-900 block">
                            #{item.payout_reference}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                        {item.paid_at && (
                          <span className="text-slate-400">
                            Paid {formatDate(item.paid_at)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {isPaid ? (
                          <span className="text-xs font-medium text-emerald-700">
                            Settled
                          </span>
                        ) : (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openPayoutModal([item], "paid")}
                          >
                            Record Payout
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payout Modal */}
      <Modal
        open={modalTargets.length > 0}
        onClose={() => setModalTargets([])}
        title={
          modalTargets.length > 1
            ? `Batch Payout (${modalTargets.length} claims)`
            : "Record Reimbursement Payout"
        }
        size="md"
      >
        <form onSubmit={handleConfirmPayout} className="space-y-4">
          {modalError && (
            <div role="alert" className="text-xs text-red-600 bg-red-50 rounded-xl px-3.5 py-2.5">
              {modalError}
            </div>
          )}

          <div className="rounded-xl bg-surface-100 border border-surface-200 p-3.5 text-xs flex items-center justify-between">
            <span className="text-slate-600 font-medium">
              {modalTargets.length} {modalTargets.length === 1 ? "claim" : "claims"} selected
            </span>
            <span className="font-manrope font-bold text-sm text-forest-900 tabular-nums">
              {modalTargets[0]?.base_currency || modalTargets[0]?.currency || ""}{" "}
              {modalTargets
                .reduce(
                  (sum, t) => sum + Number(t.converted_amount || t.amount || 0),
                  0,
                )
                .toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="payout-status" className="block text-xs font-medium text-forest-700 mb-1.5">
                Payout status
              </label>
              <select
                id="payout-status"
                value={payoutStatus}
                onChange={(e) => setPayoutStatus(e.target.value)}
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
              >
                <option value="paid">Paid (Settled)</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            {payoutStatus === "paid" && (
              <div>
                <label htmlFor="payout-date" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Payout date
                </label>
                <input
                  id="payout-date"
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>
            )}
          </div>

          <div>
            <label htmlFor="payout-ref" className="block text-xs font-medium text-forest-700 mb-1.5">
              Bank / UTR / Payment Reference {payoutStatus === "paid" ? "*" : "(optional)"}
            </label>
            <input
              id="payout-ref"
              value={payoutRef}
              onChange={(e) => setPayoutRef(e.target.value)}
              placeholder="e.g. UTR94821044"
              className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 font-mono outline-none focus:ring-2 focus:ring-forest-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setModalTargets([])}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {payoutStatus === "paid" ? "Confirm & Notify" : "Schedule Payout"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

