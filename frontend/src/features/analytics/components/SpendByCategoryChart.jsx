import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";

const COLORS = [
  "#10B981", // Emerald
  "#3B82F6", // Blue
  "#F59E0B", // Amber
  "#6366F1", // Indigo
  "#14B8A6", // Teal
  "#F43F5E", // Rose
];

export default function SpendByCategoryChart({ data = [] }) {
  const { chartData, totalSpend } = useMemo(() => {
    const sorted = [...data]
      .map((item) => ({
        name: item.category,
        value: Number(item.total || 0),
      }))
      .sort((a, b) => b.value - a.value);

    const sum = sorted.reduce((acc, item) => acc + item.value, 0);
    const mapped = sorted.map((item, index) => ({
      ...item,
      color: COLORS[index % COLORS.length],
      pct: sum ? (item.value / sum) * 100 : 0,
    }));

    return { chartData: mapped, totalSpend: sum };
  }, [data]);

  if (chartData.length === 0) {
    return (
      <div className="ethereal-card">
        <h3 className="font-manrope font-bold text-base text-forest-900 mb-1">
          Spend by Category
        </h3>
        <p className="text-xs text-slate-500">No category data yet</p>
      </div>
    );
  }

  return (
    <div className="ethereal-card flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h3 className="font-manrope font-bold text-base text-forest-900 mb-0.5">
            Spend by Category
          </h3>
          <p className="text-xs text-slate-500">
            Distribution across {chartData.length}{" "}
            {chartData.length === 1 ? "category" : "categories"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-medium text-slate-400">Top category</p>
          <p className="text-xs font-semibold text-forest-900 tabular-nums">
            {chartData[0].name} ({chartData[0].pct.toFixed(0)}%)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        {/* Donut with centered total */}
        <div className="sm:col-span-6 relative h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={62}
                outerRadius={92}
                paddingAngle={2}
                dataKey="value"
                stroke="#ffffff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                isAnimationActive={false}
                content={
                  <ChartTooltip
                    valueFormatter={(value) => {
                      const num = Number(value || 0);
                      const pct = totalSpend
                        ? ` (${((num / totalSpend) * 100).toFixed(1)}%)`
                        : "";
                      return `${num.toLocaleString("en-US", {
                        maximumFractionDigits: 2,
                      })}${pct}`;
                    }}
                  />
                }
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[11px] font-medium text-slate-400">Total</span>
            <span className="font-manrope font-bold text-base text-forest-900 tabular-nums">
              {totalSpend.toLocaleString("en-US", {
                maximumFractionDigits: 0,
              })}
            </span>
          </div>
        </div>

        {/* Clean ranked breakdown list */}
        <div className="sm:col-span-6 space-y-3">
          {chartData.map((item) => (
            <div key={item.name} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-forest-900 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-semibold text-forest-900 tabular-nums shrink-0">
                  {item.value.toLocaleString("en-US", {
                    maximumFractionDigits: 0,
                  })}{" "}
                  <span className="text-slate-400 font-medium">
                    ({item.pct.toFixed(0)}%)
                  </span>
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.max(item.pct, 2)}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
