import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";

export default function MonthlyVelocityChart({
  data = [],
  monthlyData = [],
  mini = false,
}) {
  const [range, setRange] = useState("monthly"); // "monthly" | "30d"

  const dailyRows = useMemo(
    () =>
      data.map((item) => ({
        label: item.day,
        amount: Number(item.amount || 0),
        count: Number(item.count || 0),
      })),
    [data],
  );

  const monthlyRows = useMemo(
    () =>
      monthlyData.map((item) => ({
        label: item.month,
        amount: Number(item.amount || 0),
        count: Number(item.count || 0),
      })),
    [monthlyData],
  );

  if (mini) {
    const miniData = dailyRows.length > 0 ? dailyRows : monthlyRows;
    return (
      <ResponsiveContainer width="100%" height={60}>
        <BarChart data={miniData} maxBarSize={16}>
          <Bar
            dataKey="amount"
            fill="rgba(255,255,255,0.45)"
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 10,
              fill: "rgba(255,255,255,0.65)",
              fontFamily: "Inter",
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  const activeRows = range === "monthly" ? monthlyRows : dailyRows;

  const summary = useMemo(() => {
    const total = activeRows.reduce((s, r) => s + r.amount, 0);
    const peak = activeRows.reduce(
      (best, r) => (r.amount > best.amount ? r : best),
      { label: "", amount: 0 },
    );
    return { total, peak };
  }, [activeRows]);

  return (
    <div className="ethereal-card">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="font-manrope font-bold text-base text-forest-900 mb-0.5">
            Spend Velocity
          </h3>
          <p className="text-xs text-slate-500">
            {range === "monthly"
              ? "Total reimbursement spend by month"
              : "Daily spending velocity across the last 30 days"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {activeRows.length > 0 && (
            <div className="text-right tabular-nums">
              <p className="text-[11px] font-medium text-slate-400">
                Peak ({summary.peak.label})
              </p>
              <p className="text-xs font-semibold text-forest-900">
                {summary.peak.amount.toLocaleString("en-US", {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
          )}

          <div
            role="tablist"
            aria-label="Spend velocity timeframe"
            className="inline-flex items-center p-1 rounded-lg bg-surface-100 border border-surface-200"
          >
            <button
              type="button"
              role="tab"
              aria-selected={range === "monthly"}
              onClick={() => setRange("monthly")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                range === "monthly"
                  ? "bg-white text-forest-900 shadow-xs"
                  : "text-slate-500 hover:text-forest-900"
              }`}
            >
              All months
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={range === "30d"}
              onClick={() => setRange("30d")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                range === "30d"
                  ? "bg-white text-forest-900 shadow-xs"
                  : "text-slate-500 hover:text-forest-900"
              }`}
            >
              Last 30 days
            </button>
          </div>
        </div>
      </div>

      {activeRows.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm text-slate-500">
            {range === "30d"
              ? "No expenses submitted in the last 30 days"
              : "No spend data available yet"}
          </p>
          {range === "30d" && monthlyRows.length > 0 && (
            <button
              type="button"
              onClick={() => setRange("monthly")}
              className="mt-2 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View all months ({monthlyRows.length})
            </button>
          )}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={activeRows} maxBarSize={32}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E8E6"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Inter" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Inter" }}
              tickFormatter={(val) =>
                val >= 1000 ? `${(val / 1000).toFixed(0)}k` : String(val)
              }
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ fill: "rgba(16, 185, 129, 0.07)" }}
              content={
                <ChartTooltip
                  valueFormatter={(val, _name, row) => {
                    const formatted = Number(val || 0).toLocaleString("en-US", {
                      maximumFractionDigits: 2,
                    });
                    return row?.count
                      ? `${formatted} (${row.count} ${row.count === 1 ? "claim" : "claims"})`
                      : formatted;
                  }}
                />
              }
            />
            <Bar
              dataKey="amount"
              fill="#10B981"
              radius={[5, 5, 0, 0]}
              name="Spend"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
