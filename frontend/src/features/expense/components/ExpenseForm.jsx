import { useEffect, useRef, useMemo, useState } from "react";
import {
  createExpense,
  resubmitExpense,
  updateExpense,
} from "../../../api/expenseService.js";
import { getCurrencies, getRates } from "../../../api/currencyService.js";
import { scanReceipt, uploadReceiptFile } from "../../../api/ocrService.js";
import { getCompanyPolicy } from "../../../api/policyService.js";
import {
  AlertTriangle,
  Upload,
  CalendarDays,
  FileSearch,
  FileText,
  X,
  ExternalLink,
} from "lucide-react";
import Button from "../../../components/ui/Button.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { isPdfReceipt, resolveReceiptUrl } from "../../../utils/receiptUrl.js";

const CATEGORIES = [
  { id: "Travel", label: "Travel" },
  { id: "Food", label: "Food" },
  { id: "Office", label: "Office" },
  { id: "Other", label: "Other" },
];

const DEFAULT_CURRENCIES = [
  { code: "USD", name: "US Dollar", symbol: "$" },
  { code: "INR", name: "Indian Rupee", symbol: "Rs" },
  { code: "EUR", name: "Euro", symbol: "EUR" },
  { code: "GBP", name: "British Pound", symbol: "GBP" },
];

export default function ExpenseForm({
  onClose,
  onSubmitted,
  initialData,
  editingExpense = null,
}) {
  const source = editingExpense || initialData || {};
  const isEditing = Boolean(editingExpense?.id);
  const isRejectedEdit =
    isEditing && String(editingExpense.status || "").toLowerCase() === "rejected";

  const [form, setForm] = useState({
    title: source?.title || (source?.vendor ? `${source.vendor} receipt` : ""),
    category: source?.category || "Travel",
    amount: source?.amount !== undefined && source?.amount !== null ? String(source.amount) : "",
    currency: source?.currency || "USD",
    companyCurrency: source?.base_currency || "INR",
    vendor: source?.vendor || "",
    description: source?.description || "",
    date: source?.submitted_at
      ? new Date(source.submitted_at).toISOString().split("T")[0]
      : source?.date || new Date().toISOString().split("T")[0],
    receipt_url: source?.receipt_url || "",
    gst: source?.gst !== undefined && source?.gst !== null ? String(source.gst) : "",
    invoice_number: source?.invoice_number || "",
    payment_method: source?.payment_method || "",
  });
  const [scanner, setScanner] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ocrError, setOcrError] = useState("");
  const [error, setError] = useState("");
  const [currencies, setCurrencies] = useState(DEFAULT_CURRENCIES);
  const [fxRates, setFxRates] = useState({});
  const [policy, setPolicy] = useState(null);
  const fileInputRef = useRef(null);
  const { push } = useNotifications();

  useEffect(() => {
    let active = true;
    getCompanyPolicy()
      .then((pol) => {
        if (!active || !pol) return;
        setPolicy(pol);
        if (!editingExpense && pol.currency) {
          setForm((prev) => ({ ...prev, companyCurrency: pol.currency }));
        }
      })
      .catch(() => {});

    getCurrencies()
      .then((data) => {
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const mapped = data.map((item) => ({
          code: item.code,
          name: item.currency || item.name || item.code,
          symbol: item.symbol || item.code,
        }));
        setCurrencies(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!form.currency) return undefined;

    getRates(form.currency)
      .then((data) => {
        if (!active) return;
        setFxRates(data?.rates || {});
      })
      .catch(() => {
        if (active) setFxRates({});
      });

    return () => {
      active = false;
    };
  }, [form.currency]);

  const converted = useMemo(() => {
    const raw = Number(form.amount || 0);
    if (!raw) return "0.00";
    if (form.currency === form.companyCurrency) return raw.toFixed(2);
    const rate = Number(fxRates?.[form.companyCurrency] || 0);
    if (!rate) return raw.toFixed(2);
    return (raw * rate).toFixed(2);
  }, [form.amount, form.currency, form.companyCurrency, fxRates]);

  const selectedCurrencySymbol =
    currencies.find((c) => c.code === form.currency)?.symbol || "$";

  const policyWarnings = useMemo(() => {
    if (!policy) return [];
    const warnings = [];
    const conv = Number(converted || 0);
    const cap = Number(policy.categoryCaps?.[form.category] || 0);
    if (conv > 0 && cap > 0 && conv > cap) {
      warnings.push(
        `Exceeds ${form.category} policy cap (${policy.currency} ${cap.toLocaleString("en-US")}).`,
      );
    }
    const receiptMin = Number(policy.receiptRequiredAbove || 0);
    if (conv > 0 && receiptMin > 0 && conv > receiptMin && !form.receipt_url) {
      warnings.push(
        `Receipt is required for claims above ${policy.currency} ${receiptMin.toLocaleString("en-US")}.`,
      );
    }
    return warnings;
  }, [policy, converted, form.category, form.receipt_url]);

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function processFile(file) {
    if (!file) return;
    setOcrError("");
    setScanner(true);
    try {
      const extracted = await scanReceipt(file);
      setScanner(false);
      if (extracted?.amount) update("amount", String(extracted.amount));
      if (extracted?.currency)
        update("currency", String(extracted.currency).toUpperCase());
      if (extracted?.vendor) {
        update("vendor", extracted.vendor);
        update("title", `${extracted.vendor} receipt`);
      }
      if (extracted?.date) update("date", extracted.date);
      if (
        extracted?.category &&
        CATEGORIES.find((x) => x.id === extracted.category)
      ) {
        update("category", extracted.category);
      }
      if (extracted?.gst) update("gst", String(extracted.gst));
      if (extracted?.invoiceNumber)
        update("invoice_number", extracted.invoiceNumber);
      if (extracted?.paymentMethod)
        update("payment_method", extracted.paymentMethod);
      if (extracted?.receipt_url)
        update("receipt_url", extracted.receipt_url);
    } catch {
      // Even if OCR fails (e.g. PDF or unclear photo), still persist the uploaded receipt file
      try {
        const uploaded = await uploadReceiptFile(file);
        if (uploaded?.receipt_url) {
          update("receipt_url", uploaded.receipt_url);
        }
        setOcrError("Receipt attached, but auto-extraction failed. Please fill the fields manually.");
      } catch {
        setOcrError("Receipt scan failed. You can still fill the form manually.");
      } finally {
        setScanner(false);
      }
    }
  }

  function onDrop(e) {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  }

  function onFileSelect(e) {
    const file = e.target.files?.[0];
    processFile(file);
  }

  async function submitWithMode(mode = "submit") {
    setError("");
    const isDraftSave = mode === "draft";
    if (!isDraftSave && !form.title.trim()) {
      return setError("Title is required");
    }
    if (!isDraftSave && (!form.amount || Number(form.amount) <= 0)) {
      return setError("Amount must be greater than zero");
    }

    setLoading(true);
    try {
      const payload = {
        amount: form.amount ? Number(form.amount) : 0,
        currency: form.currency,
        category: form.category,
        vendor: form.vendor || form.title || "Draft expense",
        description: form.description,
        date: form.date || null,
        receipt_url: form.receipt_url || null,
        gst: form.gst ? Number(form.gst) : null,
        invoice_number: form.invoice_number || null,
        payment_method: form.payment_method || null,
      };

      let result;
      if (isEditing) {
        if (isDraftSave) {
          result = await updateExpense(editingExpense.id, payload);
        } else {
          result = await resubmitExpense(editingExpense.id, payload);
        }
      } else {
        result = await createExpense({
          ...payload,
          status: isDraftSave ? "draft" : "pending",
        });
      }

      if (typeof onSubmitted === "function") {
        onSubmitted(result);
      }
      push({
        type: "expense_success",
        title: isDraftSave
          ? "Saved as draft"
          : isEditing
            ? "Expense resubmitted for approval"
            : "Expense submitted successfully",
      });

      if (!isEditing) {
        setForm((prev) => ({
          ...prev,
          title: "",
          amount: "",
          vendor: "",
          description: "",
          receipt_url: "",
          gst: "",
          invoice_number: "",
          payment_method: "",
        }));
      }

      if (onClose) onClose();
    } catch (err) {
      const msg =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        (typeof err?.response?.data === "string" ? err.response.data : "") ||
        err?.message ||
        "Failed to save expense. Please try again.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    submitWithMode("submit");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* OCR Drop Zone (inline) */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative rounded-xl p-6 text-center transition-all cursor-pointer ${
          scanner ? "bg-neon/5" : "bg-surface-50"
        }`}
        style={{ border: "2px dashed rgba(26, 77, 46, 0.12)" }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          className="hidden"
          onChange={onFileSelect}
        />
        {scanner && (
          <div className="absolute inset-0 rounded-xl overflow-hidden">
            <div className="scanner-line" />
          </div>
        )}
        <div className="flex items-center justify-center gap-3">
          {scanner ? (
            <FileSearch className="w-5 h-5 text-neon-700 animate-pulse-slow" />
          ) : (
            <Upload className="w-5 h-5 text-surface-400" />
          )}
          <p className="text-sm text-surface-500">
            {scanner
              ? "Scanning receipt..."
              : "Drag receipt here for AI extraction, or click to browse"}
          </p>
        </div>
      </div>

      {form.receipt_url && (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-surface-100 border border-surface-200">
          <div className="flex items-center gap-3 min-w-0">
            {isPdfReceipt(form.receipt_url) ? (
              <div className="w-10 h-10 rounded-lg bg-white border border-surface-200 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-forest-700" />
              </div>
            ) : (
              <img
                src={resolveReceiptUrl(form.receipt_url)}
                alt="Attached receipt"
                className="w-10 h-10 rounded-lg object-cover border border-surface-200 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-forest-900">
                Receipt attached
              </p>
              <a
                href={resolveReceiptUrl(form.receipt_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-forest-700 hover:underline"
              >
                Preview file
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={() => update("receipt_url", "")}
            aria-label="Remove attached receipt"
            className="p-1.5 rounded-lg text-surface-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {policyWarnings.length > 0 && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-xl px-4 py-3 space-y-1"
        >
          <div className="flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Policy Warning</span>
          </div>
          {policyWarnings.map((w) => (
            <p key={w} className="pl-5">
              {w}
            </p>
          ))}
        </div>
      )}

      {ocrError && (
        <div className="bg-amber-50 text-amber-700 text-sm rounded-xl px-4 py-3 animate-slide-down">
          {ocrError}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-600 text-sm rounded-xl px-4 py-3 animate-slide-down">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Title
        </label>
        <input
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="What was this expense for?"
          className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
        />
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Category
        </label>
        <div className="grid grid-cols-4 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => update("category", cat.id)}
              className={`p-3 rounded-xl text-center transition-all text-xs font-medium ${
                form.category === cat.id
                  ? "bg-forest-500 text-white"
                  : "bg-surface-50 text-surface-500 hover:bg-surface-100"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Amount + Currency */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
            Amount
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-surface-400 font-semibold">
              {selectedCurrencySymbol}
            </span>
            <input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) => update("amount", e.target.value)}
              placeholder="0.00"
              className="w-full bg-surface-50 rounded-xl pl-9 pr-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
            Currency
          </label>
          <select
            value={form.currency}
            onChange={(e) => update("currency", e.target.value)}
            className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter appearance-none"
          >
            {currencies.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} - {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Conversion Badge */}
      {form.amount && (
        <div className="bg-neon/5 rounded-xl px-4 py-3 flex items-center justify-between animate-slide-up">
          <span className="text-xs text-forest-600 font-medium">
            Live Conversion
          </span>
          <span className="font-manrope font-bold text-forest-900">
            {converted} {form.companyCurrency}
          </span>
        </div>
      )}

      {/* Date */}
      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Date
        </label>
        <div className="relative">
          <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
          <input
            type="date"
            value={form.date}
            onChange={(e) => update("date", e.target.value)}
            className="w-full bg-surface-50 rounded-xl pl-11 pr-4 py-3 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Vendor
        </label>
        <input
          value={form.vendor}
          onChange={(e) => update("vendor", e.target.value)}
          placeholder="Merchant or vendor"
          className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
            GST (optional)
          </label>
          <input
            type="number"
            step="0.01"
            value={form.gst}
            onChange={(e) => update("gst", e.target.value)}
            placeholder="0.00"
            className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
            Invoice Number (optional)
          </label>
          <input
            value={form.invoice_number}
            onChange={(e) => update("invoice_number", e.target.value)}
            placeholder="INV-12345"
            className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Payment Method (optional)
        </label>
        <input
          value={form.payment_method}
          onChange={(e) => update("payment_method", e.target.value)}
          placeholder="Credit Card, UPI, Cash..."
          className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter"
        />
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-forest-700 uppercase tracking-wider mb-2">
          Description
        </label>
        <textarea
          value={form.description}
          onChange={(e) => update("description", e.target.value)}
          placeholder="Additional details..."
          rows={3}
          className="w-full bg-surface-50 rounded-xl px-4 py-3 text-sm text-forest-900 placeholder:text-surface-400 outline-none focus:ring-2 focus:ring-neon/30 transition-all font-inter resize-none"
        />
      </div>

      {/* Submit / Draft Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Button type="submit" loading={loading} className="flex-1">
          {isRejectedEdit
            ? "Save & Resubmit"
            : isEditing
              ? "Submit Draft"
              : "Submit Expense"}
        </Button>
        {!isRejectedEdit && (
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => submitWithMode("draft")}
          >
            {isEditing ? "Update Draft" : "Save as Draft"}
          </Button>
        )}
        {onClose && (
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
