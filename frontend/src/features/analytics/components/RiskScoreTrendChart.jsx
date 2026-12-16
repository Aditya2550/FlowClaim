import { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";

export default function RiskScoreTrendChart({ data = [] }) {
  const { chartData, totals } = useMemo(() => {
    const mapped = data.map((item) => ({
      month: item.month,
      low: Number(item.low || 0),
      medium: Number(item.medium || 0),
      high: Number(item.high || 0),
    }));
    return {
      chartData: mapped,
      totals: {
        low: mapped.reduce((s, r) => s + r.low, 0),
        medium: mapped.reduce((s, r) => s + r.medium, 0),
        high: mapped.reduce((s, r) => s + r.high, 0),
      },
    };
  }, [data]);

  return (
    <div className="ethereal-card flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-manrope font-bold text-base text-forest-900 mb-0.5">
            Risk Score Trend
          </h3>
          <p className="text-xs text-slate-500">
            Risk level distribution over time
          </p>
        </div>

        {chartData.length > 0 && (
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Low <strong className="text-forest-900">{totals.low}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Med <strong className="text-forest-900">{totals.medium}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              High <strong className="text-forest-900">{totals.high}</strong>
            </span>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <p className="text-sm text-slate-500 py-8">No trend data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E8E6"
              vertical={false}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Inter" }}
            />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Inter" }}
            />
            <Tooltip
              isAnimationActive={false}
              cursor={{ stroke: "#CBD5E1", strokeDasharray: "3 3" }}
              content={<ChartTooltip />}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{
                fontSize: "12px",
                fontFamily: "Inter",
                color: "#475569",
              }}
            />
            <Line
              type="monotone"
              dataKey="low"
              stroke="#10B981"
              strokeWidth={2}
              dot={{ fill: "#10B981", r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2 }}
              name="Low Risk"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="medium"
              stroke="#F59E0B"
              strokeWidth={2}
              dot={{ fill: "#F59E0B", r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2 }}
              name="Medium Risk"
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="high"
              stroke="#F43F5E"
              strokeWidth={2}
              dot={{ fill: "#F43F5E", r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, stroke: "#ffffff", strokeWidth: 2 }}
              name="High Risk"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
