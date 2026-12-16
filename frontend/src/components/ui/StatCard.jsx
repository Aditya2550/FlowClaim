import { TrendingUp, TrendingDown, Minus } from "lucide-react";

const ACCENT_ICON_STYLES = {
  emerald: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
  teal: "bg-teal-50 text-teal-600",
  indigo: "bg-indigo-50 text-indigo-600",
  amber: "bg-amber-50 text-amber-600",
};

export default function StatCard({
  title,
  value,
  subtitle,
  trend,
  trendLabel,
  icon: Icon,
  accent,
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
        : "text-slate-500";

  const TrendIcon =
    trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;

  const accentIconClass = !isDark && accent && ACCENT_ICON_STYLES[accent];

  return (
    <div
      className={`rounded-xl p-5 border shadow-card ${variantClasses[variant] || variantClasses.default} ${className}`.trim()}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <p
          className={`text-xs font-semibold ${
            isDark ? "text-white/80" : "text-slate-500"
          }`}
        >
          {title}
        </p>
        {Icon &&
          (accentIconClass ? (
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${accentIconClass}`}
            >
              <Icon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </div>
          ) : (
            <Icon
              className={`w-4 h-4 shrink-0 ${
                isDark ? "text-white/75" : "text-slate-400"
              }`}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          ))}
      </div>

      <p
        className={`font-manrope font-bold text-2xl sm:text-3xl tracking-tight leading-none tabular-nums ${
          isDark ? "text-white" : "text-forest-900"
        }`}
      >
        {value}
      </p>

      {subtitle && (
        <p
          className={`text-xs font-medium mt-2.5 tabular-nums ${
            isDark ? "text-white/75" : "text-slate-500"
          }`}
        >
          {subtitle}
        </p>
      )}

      {(trend !== undefined || trendLabel) && (
        <div className="flex items-center gap-1 mt-2.5">
          <TrendIcon className={`w-3.5 h-3.5 shrink-0 ${trendColor}`} aria-hidden="true" />
          <span className={`text-xs font-medium tabular-nums ${trendColor}`}>
            {trendLabel || `${trend > 0 ? "+" : ""}${trend}%`}
          </span>
        </div>
      )}

      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
