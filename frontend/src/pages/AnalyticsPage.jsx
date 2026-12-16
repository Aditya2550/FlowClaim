import { useEffect, useMemo, useState } from "react";
import SpendByCategoryChart from "../features/analytics/components/SpendByCategoryChart.jsx";
import ApprovalRateChart from "../features/analytics/components/ApprovalRateChart.jsx";
import RiskScoreTrendChart from "../features/analytics/components/RiskScoreTrendChart.jsx";
import TurnaroundTimeCard from "../features/analytics/components/TurnaroundTimeCard.jsx";
import MonthlyVelocityChart from "../features/analytics/components/MonthlyVelocityChart.jsx";
import StatCard from "../components/ui/StatCard.jsx";
import { SkeletonStatCard } from "../components/ui/Skeleton.jsx";
import { getAnalytics } from "../api/analyticsService.js";
import { getExpenses } from "../api/expenseService.js";
import { exportExpensesToCsv } from "../utils/csvExport.js";
import { DollarSign, Users, TrendingUp, Activity, Download } from "lucide-react";

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState({
    byCategory: [],
    byUser: [],
    risk: [],
    riskTrend: [],
    approvalRate: [],
    monthlyVelocity: [],
    monthlySpend: [],
    turnaround: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);

  async function handleExportCsv() {
    setExporting(true);
    try {
      const rows = await getExpenses();
      exportExpensesToCsv(rows, "flowclaim-analytics-export");
    } finally {
      setExporting(false);
    }
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    getAnalytics()
      .then((data) => {
        if (!active) return;
        setAnalytics({
          byCategory: data?.byCategory || [],
          byUser: data?.byUser || [],
          risk: data?.risk || [],
          riskTrend: data?.riskTrend || [],
          approvalRate: data?.approvalRate || [],
          monthlyVelocity: data?.monthlyVelocity || [],
          monthlySpend: data?.monthlySpend || [],
          turnaround: data?.turnaround || null,
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Failed to load analytics",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const totals = useMemo(() => {
    const totalSpend = analytics.byCategory.reduce(
      (sum, item) => sum + Number(item.total || 0),
      0,
    );
    const totalUsers = analytics.byUser.length;
    const totalEntries = analytics.byUser.reduce(
      (sum, item) => sum + Number(item.count || 0),
      0,
    );
    const approvedRisk = analytics.risk.find(
      (item) => item.risk_level === "LOW",
    );
    const lowRiskCount = Number(approvedRisk?.count || 0);
    const lowRiskPct = totalEntries
      ? (lowRiskCount / totalEntries) * 100
      : 0;
    const avgPerClaim = totalEntries ? totalSpend / totalEntries : 0;
    const claimsPerEmployee = totalUsers ? totalEntries / totalUsers : 0;

    return {
      totalSpend,
      totalUsers,
      totalEntries,
      lowRiskCount,
      lowRiskPct,
      approvalRate: lowRiskPct.toFixed(1),
      avgPerClaim,
      claimsPerEmployee,
      categoryCount: analytics.byCategory.length,
    };
  }, [analytics]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-manrope font-bold text-2xl text-forest-900">
            Analytics Dashboard
          </h1>
          <p className="text-sm text-surface-500 mt-1">
            Comprehensive spending and approval insights
          </p>
        </div>
        <button
          type="button"
          disabled={exporting || loading}
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-700 text-white text-xs font-semibold hover:bg-forest-800 transition-colors disabled:opacity-50 shrink-0"
        >
          <Download className="w-4 h-4" />
          {exporting ? "Exporting..." : "Export Audit CSV"}
        </button>
      </div>

      {/* Stat Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {loading ? (
          <>
            <SkeletonStatCard />
            <SkeletonStatCard />
            <SkeletonStatCard />
            <SkeletonStatCard />
          </>
        ) : (
          <>
            <StatCard
              title="Total Spend"
              value={totals.totalSpend.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              subtitle={
                totals.totalEntries > 0
                  ? `Avg ${totals.avgPerClaim.toLocaleString("en-US", { maximumFractionDigits: 0 })} / claim`
                  : "No spend recorded yet"
              }
              icon={DollarSign}
              accent="emerald"
              className="border-l-[3px] border-l-emerald-500"
            />
            <StatCard
              title="Active Employees"
              value={String(totals.totalUsers)}
              subtitle={
                totals.totalUsers > 0
                  ? `${totals.claimsPerEmployee.toFixed(1)} claims / employee`
                  : "No active submitters"
              }
              icon={Users}
              accent="blue"
            />
            <StatCard
              title="Low-Risk Share"
              value={`${totals.approvalRate}%`}
              subtitle={
                totals.totalEntries > 0
                  ? `${totals.lowRiskCount} of ${totals.totalEntries} claims`
                  : "No risk data yet"
              }
              icon={TrendingUp}
              accent="teal"
            >
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-500 rounded-full"
                  style={{ width: `${Math.min(totals.lowRiskPct, 100)}%` }}
                />
              </div>
            </StatCard>
            <StatCard
              title="Processed Claims"
              value={String(totals.totalEntries)}
              subtitle={
                totals.categoryCount > 0
                  ? `Across ${totals.categoryCount} ${totals.categoryCount === 1 ? "category" : "categories"}`
                  : "No claims yet"
              }
              icon={Activity}
              accent="indigo"
            />
          </>
        )}
      </div>

      {!loading && error && (
        <div className="ethereal-card text-sm text-red-600">{error}</div>
      )}

      {!loading && !error && analytics.byCategory.length === 0 && (
        <div className="ethereal-card text-sm text-surface-500">
          No analytics data yet. Submit and review a few expenses to populate
          charts.
        </div>
      )}

      {/* Charts Grid */}
      {!loading && !error && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SpendByCategoryChart data={analytics.byCategory} />
            <ApprovalRateChart data={analytics.approvalRate} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <RiskScoreTrendChart data={analytics.riskTrend} />
            <TurnaroundTimeCard avgDays={analytics.turnaround?.avg_days} />
          </div>

          <MonthlyVelocityChart
            data={analytics.monthlyVelocity}
            monthlyData={analytics.monthlySpend}
          />
        </>
      )}
    </div>
  );
}
