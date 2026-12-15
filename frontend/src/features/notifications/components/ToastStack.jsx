import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, X, XCircle } from "lucide-react";
import { useAuth } from "../../../context/AuthContext.jsx";
import {
  getNotificationLabel,
  getNotificationLink,
} from "../utils/notificationHelpers.js";

export default function ToastStack({ items = [], onDismiss }) {
  if (!items || items.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 sm:right-6 top-4 sm:top-6 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none"
    >
      {items.slice(0, 3).map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onDismiss }) {
  const [isExiting, setIsExiting] = useState(false);
  const dismissTimerRef = useRef(null);
  const exitTimerRef = useRef(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    exitTimerRef.current = setTimeout(() => {
      setIsExiting(true);
    }, 4600);

    dismissTimerRef.current = setTimeout(() => {
      onDismiss?.(toast.id);
    }, 4800);

    return () => {
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, [toast.id, onDismiss]);

  const handleManualDismiss = (e) => {
    e?.stopPropagation?.();
    if (isExiting) return;
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);

    setIsExiting(true);
    setTimeout(() => {
      onDismiss?.(toast.id);
    }, 180);
  };

  const isExpenseSuccess =
    toast.type === "expense_success" || toast.type === "expense_approved";
  const isRejected = toast.type === "expense_rejected";
  const link =
    toast.type !== "expense_success"
      ? getNotificationLink(toast, user?.role)
      : null;

  const handleToastClick = () => {
    if (link) {
      navigate(link);
      handleManualDismiss();
    }
  };

  const Icon = isExpenseSuccess
    ? CheckCircle2
    : isRejected
      ? XCircle
      : Bell;

  const iconColor = isExpenseSuccess
    ? "text-emerald-600"
    : isRejected
      ? "text-red-600"
      : "text-forest-600";

  const label =
    toast.type === "expense_success"
      ? "Success"
      : getNotificationLabel(toast.type);

  return (
    <div
      onClick={link ? handleToastClick : undefined}
      role={link ? "button" : undefined}
      tabIndex={link ? 0 : undefined}
      onKeyDown={
        link
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleToastClick();
              }
            }
          : undefined
      }
      className={`pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl px-4 py-3 flex items-start gap-3 border border-forest-500/10 shadow-elevated ${
        link
          ? "cursor-pointer hover:bg-white transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
          : ""
      } ${isExiting ? "animate-toast-out" : "animate-toast-in"}`}
    >
      <div className="pt-0.5 shrink-0">
        <Icon className={`w-4 h-4 ${iconColor}`} strokeWidth={1.75} aria-hidden="true" />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-forest-700 leading-tight">
          {label}
        </p>
        <p className="text-sm font-medium text-forest-900 leading-snug mt-0.5 break-words">
          {toast.title}
        </p>
      </div>

      <button
        type="button"
        onClick={handleManualDismiss}
        className="text-surface-400 hover:text-forest-700 hover:bg-forest-50/70 p-1 rounded-lg transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
        aria-label="Dismiss notification"
      >
        <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
