import { Clock, CheckCircle2, XCircle, Eye } from "lucide-react";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    className: "badge-pending",
    icon: Clock,
  },
  PENDING_MANAGER: {
    label: "Pending manager",
    className: "badge-pending",
    icon: Clock,
  },
  IN_FINANCE: {
    label: "In finance",
    className: "badge-review",
    icon: Eye,
  },
  IN_REVIEW: {
    label: "In review",
    className: "badge-review",
    icon: Eye,
  },
  CURRENT: {
    label: "In review",
    className: "badge-review",
    icon: Eye,
  },
  APPROVED: {
    label: "Approved",
    className: "badge-approved",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "Rejected",
    className: "badge-rejected",
    icon: XCircle,
  },
};

const SIZE_CLASSES = {
  xs: "px-2 py-0.5 text-xs gap-1",
  sm: "px-2 py-1 text-xs gap-1.5",
  md: "px-3 py-1 text-xs gap-1.5",
};

export default function StatusBadge({ status, size = "sm" }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center font-medium rounded-md whitespace-nowrap ${config.className} ${SIZE_CLASSES[size] || SIZE_CLASSES.sm}`}
    >
      <Icon
        className="w-3.5 h-3.5 shrink-0"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {config.label}
    </span>
  );
}
