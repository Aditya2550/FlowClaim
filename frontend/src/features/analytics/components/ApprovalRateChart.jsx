import { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import ChartTooltip from "./ChartTooltip.jsx";

export default function ApprovalRateChart({ data = [] }) {
  const { chartData, totalApproved, totalRejected, approvalPct } = useMemo(() => {
    const mapped = data.map((item) => ({
      month: item.month,
      approved: Number(item.approved || 0),
      rejected: Number(item.rejected || 0),
    }));
    const approvedSum = mapped.reduce((s, r) => s + r.approved, 0);
    const rejectedSum = mapped.reduce((s, r) => s + r.rejected, 0);
    const total = approvedSum + rejectedSum;
    return {
      chartData: mapped,
      totalApproved: approvedSum,
      totalRejected: rejectedSum,
      approvalPct: total ? ((approvedSum / total) * 100).toFixed(1) : null,
    };
  }, [data]);

  return (
    <div className="ethereal-card flex flex-col justify-between">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="font-manrope font-bold text-base text-forest-900 mb-0.5">
            Approval Rate
          </h3>
          <p className="text-xs text-slate-500">
            Monthly approved vs rejected expenses
          </p>
        </div>

        {approvalPct !== null && (
          <div className="text-right shrink-0">
            <p className="font-manrope font-bold text-lg text-forest-900 leading-none tabular-nums">
              {approvalPct}%
            </p>
            <p className="text-[11px] font-medium text-slate-500 mt-1 tabular-nums">
              <span className="text-teal-600 font-semibold">{totalApproved}</span> approved ·{" "}
              <span className="text-amber-600 font-semibold">{totalRejected}</span> rejected
            </p>
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <p className="text-sm text-slate-500 py-8">No approval data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} barGap={6} maxBarSize={26}>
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
              cursor={{ fill: "rgba(20, 184, 166, 0.07)" }}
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
            <Bar
              dataKey="approved"
              fill="#14B8A6"
              radius={[5, 5, 0, 0]}
              name="Approved"
              isAnimationActive={false}
            />
            <Bar
              dataKey="rejected"
              fill="#F59E0B"
              radius={[5, 5, 0, 0]}
              name="Rejected"
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
