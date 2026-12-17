import { useEffect, useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuthContext } from "../../context/AuthContext.jsx";
import { useNotifications } from "../../context/NotificationContext.jsx";
import NotificationBell from "../../features/notifications/components/NotificationBell.jsx";
import ToastStack from "../../features/notifications/components/ToastStack.jsx";
import {
  BarChart3,
  CircleCheckBig,
  FileCheck,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";

const NAV_ITEMS = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  {
    path: "/approvals",
    label: "Pending approvals",
    icon: FileCheck,
    roles: ["admin", "manager", "finance", "director"],
  },
  {
    path: "/approval-history",
    label: "Approval history",
    icon: History,
    roles: ["admin", "manager", "finance", "director"],
  },
  { path: "/expenses", label: "My expenses", icon: Receipt },
  {
    path: "/analytics",
    label: "Analytics",
    icon: BarChart3,
    roles: ["admin", "manager", "finance", "director"],
  },
  {
    path: "/payouts",
    label: "Payouts",
    icon: Wallet,
    roles: ["finance", "admin"],
  },
  {
    path: "/admin",
    label: "Approval rules",
    icon: ShieldCheck,
    roles: ["admin"],
  },
  {
    path: "/users",
    label: "Team & users",
    icon: Users,
    roles: ["admin"],
  },
  {
    path: "/my-approvals",
    label: "My approvals",
    icon: CircleCheckBig,
    roles: ["employee"],
  },
];

const ROUTE_TITLES = {
  "/dashboard": "Dashboard",
  "/approvals": "Pending approvals",
  "/manager": "Pending approvals",
  "/approval-history": "Approval history",
  "/expenses": "My expenses",
  "/employee": "My expenses",
  "/analytics": "Analytics",
  "/payouts": "Finance payouts",
  "/admin": "Approval rules",
  "/users": "Team & users",
  "/my-approvals": "My approvals",
};

function formatRoleLabel(role) {
  if (!role) return "Employee";
  const lower = String(role).toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function AppLayout() {
  const { user, logout } = useAuthContext();
  const { toasts, dismiss } = useNotifications();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter(
    (item) =>
      !item.roles ||
      (user && item.roles.includes(String(user.role || "").toLowerCase())),
  );

  const pageTitle = ROUTE_TITLES[location.pathname] || "Workspace";

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") setMobileMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full w-full">
      {/* Brand header */}
      <div className="h-14 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <Link
          to="/dashboard"
          onClick={() => setMobileMenuOpen(false)}
          className="font-manrope font-bold text-lg text-white tracking-tight rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
        >
          FlowClaim
        </Link>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="md:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Primary action */}
      <div className="p-4 pb-2">
        <Link
          to="/expenses"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center justify-center gap-2 w-full h-10 px-4 rounded-xl bg-neon text-forest-900 text-sm font-semibold hover:brightness-95 active:scale-[0.98] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest-600"
        >
          <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          New claim
        </Link>
      </div>

      {/* Navigation */}
      <nav aria-label="Workspace navigation" className="flex-1 px-3 py-3 overflow-y-auto">
        <p className="px-3 mb-2 text-xs font-medium text-white/55">
          {formatRoleLabel(user?.role)} workspace
        </p>
        <div className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path === "/approvals" && location.pathname === "/manager") ||
              (item.path === "/expenses" && location.pathname === "/employee");

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 h-10 px-3 rounded-xl text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon ${
                  isActive
                    ? "bg-neon text-forest-900 font-semibold"
                    : "text-white/75 hover:text-white hover:bg-white/10 font-medium"
                }`}
              >
                <Icon
                  className="w-4 h-4 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Sign out footer */}
      <div className="p-3 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            logout();
          }}
          className="flex items-center gap-3 w-full h-10 px-3 rounded-xl text-sm font-medium text-red-300 hover:text-red-200 hover:bg-red-500/10 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neon"
        >
          <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-100">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 bg-gradient-to-b from-forest-500 to-forest-700 flex-col shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 md:hidden flex"
        >
          <div
            className="fixed inset-0 bg-forest-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] bg-gradient-to-b from-forest-500 to-forest-700 flex flex-col h-full shadow-2xl z-10 animate-slide-in-left">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 bg-white/90 backdrop-blur-md border-b border-surface-200 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 -ml-1.5 rounded-lg text-forest-800 hover:bg-surface-100 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="font-manrope font-bold text-base text-forest-900 truncate md:hidden">
              FlowClaim
            </span>
            <span className="hidden md:inline-block font-manrope font-medium text-sm text-forest-700 truncate">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <NotificationBell />

            <div className="h-5 w-px bg-surface-200 hidden sm:block" aria-hidden="true" />

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-sm font-semibold text-forest-900 font-manrope">
                  {user?.name || "User"}
                </p>
                <p className="text-xs text-surface-500">
                  {user?.title || formatRoleLabel(user?.role)}
                </p>
              </div>
              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-gradient-to-r from-forest-600 to-emerald-500 flex items-center justify-center text-white font-manrope font-bold text-xs shadow-sm ring-2 ring-white shrink-0"
              >
                {getInitials(user?.name)}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-[1440px] mx-auto w-full">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Toast Stack */}
      <ToastStack items={toasts} onDismiss={dismiss} />
    </div>
  );
}
