import { TrendingUp, TrendingDown, Minus } from "lucide-react";

export default function StatCard({
  title,
  value,
  trend,
  trendLabel,
  icon: Icon,
  variant = "default",
  className = "",
  children,
}) {
  const variantClasses = {
    default: "bg-white text-forest-900 border-surface-200",
    forest: "bg-forest-500 text-white border-forest-600",
    neon: "bg-gradient-to-br from-forest-500 to-forest-700 text-white border-forest-600",
  };

  const isDark = variant === "forest" || variant === "neon";

  const trendColor = isDark
    ? "text-white/80"
    : trend > 0
      ? "text-emerald-600"
      : trend < 0
        ? "text-red-500"
        : "text-surface-400";

  const TrendIcon =
    trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;

  return (
    <div
      className={`rounded-xl p-5 border shadow-card ${variantClasses[variant] || variantClasses.default} ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <p
          className={`text-xs font-medium ${
            isDark ? "text-white/75" : "text-surface-500"
          }`}
        >
          {title}
        </p>
        {Icon && (
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isDark ? "text-white/75" : "text-surface-500"
            }`}
            strokeWidth={1.75}
            aria-hidden="true"
          />
        )}
      </div>

      <p
        className={`font-manrope font-semibold text-2xl sm:text-3xl tracking-tight leading-none tabular-nums ${
          isDark ? "text-white" : "text-forest-900"
        }`}
      >
        {value}
      </p>

      {(trend !== undefined || trendLabel) && (
        <div className="flex items-center gap-1 mt-3">
          <TrendIcon className={`w-3.5 h-3.5 shrink-0 ${trendColor}`} aria-hidden="true" />
          <span className={`text-xs font-medium tabular-nums ${trendColor}`}>
            {trendLabel || `${trend > 0 ? "+" : ""}${trend}%`}
          </span>
        </div>
      )}

      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
