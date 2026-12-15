import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, XCircle, FileText } from "lucide-react";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { useAuth } from "../../../context/AuthContext.jsx";
import { getNotificationLink } from "../utils/notificationHelpers.js";

const ICON_MAP = {
  approval_requested: FileText,
  expense_approved: CheckCircle2,
  expense_rejected: XCircle,
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const {
    notifications,
    unreadCount,
    markRead,
    markAllRead,
    loadMore,
    hasMore,
    loadingMore,
  } = useNotifications();
  const { user } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      return () => document.removeEventListener("keydown", handleKeyDown);
    }
  }, [open]);

  function handleNotificationClick(item) {
    markRead(item.id);
    setOpen(false);
    const link = getNotificationLink(item, user?.role);
    if (link) {
      navigate(link);
    }
  }

  function formatRelativeTime(dateString) {
    if (!dateString) return "";
    let normalized = dateString;
    if (typeof dateString === "string") {
      const trimmed = dateString.trim();
      if (!trimmed.endsWith("Z") && !/[+-]\d{2}(:\d{2})?$/.test(trimmed)) {
        normalized = trimmed.replace(" ", "T") + "Z";
      }
    }
    const date = new Date(normalized);
    const now = new Date();
    const diffMs = Math.max(0, now - date);
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay === 1) return "Yesterday";
    if (diffDay < 7) return `${diffDay}d ago`;

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  const badgeText = unreadCount > 99 ? "99+" : unreadCount;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        aria-haspopup="menu"
        className="relative p-2 rounded-xl hover:bg-surface-100 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
      >
        <Bell className="w-[18px] h-[18px] text-forest-700" strokeWidth={1.75} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold tabular-nums rounded-full flex items-center justify-center leading-none">
            {badgeText}
          </span>
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Notifications list"
          className="absolute right-0 top-full mt-2 w-[min(22rem,calc(100vw-2rem))] bg-white rounded-2xl overflow-hidden animate-slide-down z-50 shadow-elevated border border-surface-200"
        >
          <div className="px-4 py-3 flex items-center justify-between border-b border-surface-200">
            <h4 className="font-manrope font-semibold text-sm text-forest-900">
              Notifications
            </h4>
            <div className="flex items-center gap-3">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllRead()}
                  className="text-xs text-forest-700 hover:text-forest-900 font-semibold transition-colors duration-150 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                >
                  Mark all read
                </button>
              )}
              <span className="text-xs text-surface-400 tabular-nums">
                {unreadCount} unread
              </span>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-surface-200">
            {notifications.length === 0 && (
              <p className="px-4 py-8 text-sm text-surface-400 text-center">
                No notifications yet
              </p>
            )}
            {notifications.map((item) => {
              const Icon = ICON_MAP[item.type] || Bell;
              const isApproval = item.type === "approval_requested";
              const isApproved = item.type === "expense_approved";
              const isRejected = item.type === "expense_rejected";

              const iconColor = isApproval
                ? "text-amber-600"
                : isApproved
                  ? "text-emerald-600"
                  : isRejected
                    ? "text-rose-600"
                    : "text-surface-500";

              return (
                <button
                  type="button"
                  role="menuitem"
                  key={item.id}
                  onClick={() => handleNotificationClick(item)}
                  className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors duration-150 hover:bg-surface-100 focus-visible:outline-none focus-visible:bg-surface-200 ${
                    !item.is_read ? "bg-neon-50/20" : "bg-white"
                  }`}
                >
                  <div className="w-5 pt-0.5 flex justify-center shrink-0">
                    <Icon
                      className={`w-4 h-4 ${iconColor}`}
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-forest-900 leading-snug font-medium">
                      {item.title}
                    </p>
                    {item.body && (
                      <p className="text-xs text-surface-500 mt-1 leading-snug">
                        {item.body}
                      </p>
                    )}
                    <p className="text-xs text-surface-400 mt-1 tabular-nums">
                      {formatRelativeTime(item.created_at)}
                    </p>
                  </div>
                  {!item.is_read && (
                    <span
                      aria-label="Unread"
                      className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {hasMore && (
            <div className="p-2.5 border-t border-surface-200 text-center bg-surface-100/50">
              <button
                type="button"
                onClick={() => loadMore()}
                disabled={loadingMore}
                className="text-xs font-semibold text-forest-700 hover:text-forest-900 transition-colors duration-150 py-1 px-3 rounded-lg hover:bg-surface-200 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
