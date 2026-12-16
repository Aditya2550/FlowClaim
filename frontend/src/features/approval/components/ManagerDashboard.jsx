import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { DollarSign, TrendingUp, Clock } from "lucide-react";
import StatCard from "../../../components/ui/StatCard.jsx";
import { SkeletonStatCard } from "../../../components/ui/Skeleton.jsx";
import ApprovalQueue from "./ApprovalQueue.jsx";
import MonthlyVelocityChart from "../../analytics/components/MonthlyVelocityChart.jsx";
import EfficiencyDonut from "../../analytics/components/EfficiencyDonut.jsx";
import { getPending } from "../../../api/approvalService.js";
import { getAnalytics } from "../../../api/analyticsService.js";
import { useSocket } from "../../../hooks/useSocket.js";

export default function ManagerDashboard() {
  const [pendingItems, setPendingItems] = useState([]);
  const [analytics, setAnalytics] = useState({
    byCategory: [],
    approvalRate: [],
    monthlyVelocity: [],
    monthlySpend: [],
    turnaround: null,
  });
  const [loading, setLoading] = useState(true);

  const loadSummary = useCallback(async () => {
    try {
      const [pendingRows, analyticsData] = await Promise.all([
        getPending().catch(() => []),
        getAnalytics().catch(() => null),
      ]);
      setPendingItems(Array.isArray(pendingRows) ? pendingRows : []);
      if (analyticsData) {
        setAnalytics({
          byCategory: analyticsData.byCategory || [],
          approvalRate: analyticsData.approvalRate || [],
          monthlyVelocity: analyticsData.monthlyVelocity || [],
          monthlySpend: analyticsData.monthlySpend || [],
          turnaround: analyticsData.turnaround || null,
        });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useSocket({
    onApprovalUpdate: () => {
      loadSummary();
    },
  });

  const summary = useMemo(() => {
    const pendingTotal = pendingItems.reduce(
      (sum, item) => sum + Number(item.converted_amount || item.amount || 0),
      0,
    );
    const currency =
      pendingItems[0]?.base_currency || pendingItems[0]?.currency || "";

    const totalApproved = analytics.approvalRate.reduce(
      (sum, item) => sum + Number(item.approved || 0),
      0,
    );
    const totalRejected = analytics.approvalRate.reduce(
      (sum, item) => sum + Number(item.rejected || 0),
      0,
    );
    const totalAll = totalApproved + totalRejected + pendingItems.length;
    const efficiencyPct = totalAll
      ? Math.round((totalApproved / totalAll) * 100)
      : 0;

    const sortedCategories = [...analytics.byCategory].sort(
      (a, b) => Number(b.total || 0) - Number(a.total || 0),
    );
    const topCategory = sortedCategories[0] || null;

    const avgDays =
      analytics.turnaround?.avg_days !== undefined &&
      analytics.turnaround?.avg_days !== null
        ? Number(analytics.turnaround.avg_days).toFixed(1)
        : null;

    return {
      pendingTotal,
      pendingCount: pendingItems.length,
      currency,
      efficiencyPct,
      topCategory,
      avgDays,
    };
  }, [pendingItems, analytics]);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-manrope font-bold text-2xl text-forest-900">
          Manager Overview
        </h1>
        <p className="text-sm text-surface-500 mt-1 max-w-xl">
          Review pending reimbursement claims, inspect attached receipts, and track team approval turnaround.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading ? (
          <>
            <SkeletonStatCard />
            <SkeletonStatCard />
            <SkeletonStatCard />
          </>
        ) : (
          <>
            <StatCard
              title="Total Pending"
              value={`${summary.currency ? `${summary.currency} ` : ""}${summary.pendingTotal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              trendLabel={`${summary.pendingCount} pending ${summary.pendingCount === 1 ? "claim" : "claims"}`}
              icon={DollarSign}
            />

            <StatCard title="Team Spending" variant="neon">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-manrope font-bold text-white">
                  Monthly Velocity
                </span>
              </div>
              <MonthlyVelocityChart
                data={analytics.monthlyVelocity}
                monthlyData={analytics.monthlySpend}
                mini
              />
            </StatCard>

            <div className="rounded-xl bg-white p-5 border border-surface-200 shadow-card flex flex-col items-center justify-center">
              <EfficiencyDonut value={summary.efficiencyPct} />
              <p className="text-xs font-medium text-surface-500 mt-3">
                Approval Ratio
              </p>
              <p className="text-xs text-surface-400 mt-0.5">
                Approved vs total tracked
              </p>
            </div>
          </>
        )}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Pending Queue */}
        <div>
          <ApprovalQueue />
        </div>

        {/* Live Summary Sidebar */}
        <div className="space-y-4">
          <div className="ethereal-card">
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-xl bg-surface-100">
                <TrendingUp className="w-4 h-4 text-forest-600" />
              </div>
              <h3 className="font-manrope font-bold text-sm text-forest-900">
                Queue Summary
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-xs font-medium text-surface-500 mb-1">
                  Top spending category
                </p>
                {summary.topCategory ? (
                  <p className="text-sm font-semibold text-forest-900 tabular-nums">
                    {summary.topCategory.category} ·{" "}
                    {Number(summary.topCategory.total || 0).toLocaleString(
                      "en-US",
                      { maximumFractionDigits: 2 },
                    )}
                  </p>
                ) : (
                  <p className="text-xs text-surface-500">
                    No category data yet
                  </p>
                )}
              </div>

              <div className="bg-surface-100 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-forest-600" />
                  <p className="text-xs font-semibold text-forest-900">
                    Average turnaround
                  </p>
                </div>
                <p className="text-sm font-semibold text-forest-900 tabular-nums">
                  {summary.avgDays !== null
                    ? `${summary.avgDays} days`
                    : "No completed approvals yet"}
                </p>
              </div>
            </div>
          </div>

          <Link
            to="/approval-history"
            className="block w-full py-3 text-center text-xs font-semibold text-forest-700 hover:text-forest-900 ethereal-card transition-colors"
          >
            View Full Audit Log
          </Link>
        </div>
      </div>
    </div>
  );
}
