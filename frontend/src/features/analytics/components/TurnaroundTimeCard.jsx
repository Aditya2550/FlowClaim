import { Clock } from "lucide-react";

const SLA_BANDS = [
  {
    id: "fast",
    label: "On target",
    range: "≤ 2 days",
    match: (d) => d <= 2,
    activeClass: "bg-emerald-50 border-emerald-200 text-emerald-800",
    dotClass: "bg-emerald-500",
  },
  {
    id: "moderate",
    label: "Moderate",
    range: "2 – 5 days",
    match: (d) => d > 2 && d <= 5,
    activeClass: "bg-amber-50 border-amber-200 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    id: "slow",
    label: "Delayed",
    range: "> 5 days",
    match: (d) => d > 5,
    activeClass: "bg-rose-50 border-rose-200 text-rose-800",
    dotClass: "bg-rose-500",
  },
];

export default function TurnaroundTimeCard({ avgDays }) {
  const hasValue =
    avgDays !== null &&
    avgDays !== undefined &&
    avgDays !== "" &&
    !Number.isNaN(Number(avgDays));
  const days = hasValue ? Math.max(0, Number(avgDays)) : 0;
  const hours = hasValue ? (days * 24).toFixed(1) : null;
  const barPercent = hasValue ? Math.min((days / 7) * 100, 100) : 0;

  const activeBand = hasValue ? SLA_BANDS.find((b) => b.match(days)) : null;

  const barColor = !hasValue
    ? "bg-slate-300"
    : days <= 2
      ? "bg-emerald-500"
      : days <= 5
        ? "bg-amber-500"
        : "bg-rose-500";

  return (
    <div className="ethereal-card flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-manrope font-bold text-base text-forest-900 mb-0.5">
            Avg. Turnaround Time
          </h3>
          <p className="text-xs text-slate-500">
            Average time from submission to final decision
          </p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        </div>
      </div>

      {/* Main figure + hours + SLA pill */}
      <div className="my-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <p className="font-manrope font-bold text-5xl text-forest-900 tracking-tight tabular-nums">
              {hasValue ? days.toFixed(1) : "—"}
            </p>
            <span className="text-sm font-medium text-slate-500">
              {hasValue ? `days (~${hours} hrs)` : "no finalized claims yet"}
            </span>
          </div>

          {activeBand && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${activeBand.activeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${activeBand.dotClass}`} />
              {activeBand.label}
            </span>
          )}
        </div>

        {/* Scale bar with 2-day target marker */}
        <div className="mt-5">
          <div className="relative bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
              style={{ width: `${barPercent}%` }}
            />
          </div>
          <div className="flex justify-between mt-1.5 text-[11px] text-slate-400 tabular-nums">
            <span>0 days</span>
            <span>2d target</span>
            <span>5d</span>
            <span>7+ days</span>
          </div>
        </div>
      </div>

      {/* SLA benchmark breakdown */}
      <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-surface-200">
        {SLA_BANDS.map((band) => {
          const isCurrent = activeBand?.id === band.id;
          return (
            <div
              key={band.id}
              className={`rounded-xl px-3 py-2.5 border text-left ${
                isCurrent
                  ? band.activeClass
                  : "bg-surface-100/60 border-surface-200 text-slate-500"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${band.dotClass}`} />
                <span className="text-xs font-semibold">{band.label}</span>
              </div>
              <p className="text-[11px] opacity-80 mt-0.5 tabular-nums">
                {band.range}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
