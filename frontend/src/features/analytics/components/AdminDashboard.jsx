import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../../components/ui/StatCard.jsx";
import { SkeletonStatCard } from "../../../components/ui/Skeleton.jsx";
import SpendByCategoryChart from "./SpendByCategoryChart.jsx";
import ApprovalRateChart from "./ApprovalRateChart.jsx";
import { getAnalytics } from "../../../api/analyticsService.js";
import { BarChart3, Users, TrendingUp, ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState({
    byCategory: [],
    byUser: [],
    approvalRate: [],
    monthlyVelocity: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
          approvalRate: data?.approvalRate || [],
          monthlyVelocity: data?.monthlyVelocity || [],
        });
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err?.response?.data?.error ||
            err?.response?.data?.message ||
            "Failed to load admin overview",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const metrics = useMemo(() => {
    const totalSpend = analytics.byCategory.reduce(
      (sum, item) => sum + Number(item.total || 0),
      0,
    );
    const activeSubmitters = analytics.byUser.length;
    const totalApproved = analytics.approvalRate.reduce(
      (sum, item) => sum + Number(item.approved || 0),
      0,
    );
    const totalRejected = analytics.approvalRate.reduce(
      (sum, item) => sum + Number(item.rejected || 0),
      0,
    );
    const totalDecided = totalApproved + totalRejected;
    const approvalPct = totalDecided
      ? `${((totalApproved / totalDecided) * 100).toFixed(1)}%`
      : "—";

    return {
      totalSpend,
      activeSubmitters,
      approvalPct,
      totalDecided,
    };
  }, [analytics]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-manrope font-bold text-2xl text-forest-900">
          Admin Overview
        </h1>
        <p className="text-sm text-surface-500 mt-1">
          Company-wide expense management summary
        </p>
      </div>

      {error && (
        <div className="ethereal-card text-sm text-red-600">{error}</div>
      )}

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
              title="Active Submitters"
              value={String(metrics.activeSubmitters)}
              icon={Users}
            />
            <StatCard
              title="Total Spend"
              value={metrics.totalSpend.toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}
              icon={BarChart3}
              variant="neon"
            />
            <StatCard
              title="Approval Rate"
              value={metrics.approvalPct}
              trendLabel={
                metrics.totalDecided > 0
                  ? `${metrics.totalDecided} decided claims`
                  : "No decided claims yet"
              }
              icon={TrendingUp}
            />
          </>
        )}
      </div>

      {/* Live Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SpendByCategoryChart data={analytics.byCategory} />
        <ApprovalRateChart data={analytics.approvalRate} />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/analytics"
          className="ethereal-card flex items-center justify-between hover:bg-surface-100/50 transition-colors"
        >
          <div>
            <p className="font-manrope font-bold text-sm text-forest-900">
              Full Analytics Dashboard
            </p>
            <p className="text-xs text-surface-500 mt-0.5">
              Detailed charts and spending insights
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-surface-400" />
        </Link>
        <Link
          to="/admin"
          className="ethereal-card flex items-center justify-between hover:bg-surface-100/50 transition-colors"
        >
          <div>
            <p className="font-manrope font-bold text-sm text-forest-900">
              Approval Workflow Settings
            </p>
            <p className="text-xs text-surface-500 mt-0.5">
              Configure rules, thresholds, and approvers
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-surface-400" />
        </Link>
      </div>
    </div>
  );
}
