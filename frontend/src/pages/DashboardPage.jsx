import { useAuthContext } from "../context/AuthContext.jsx";
import EmployeeDashboard from "../features/expense/components/EmployeeDashboard.jsx";
import ManagerDashboard from "../features/approval/components/ManagerDashboard.jsx";
import AdminDashboard from "../features/analytics/components/AdminDashboard.jsx";

export default function DashboardPage() {
  const { user } = useAuthContext();
  const role = String(user?.role || "employee").toLowerCase();

  if (role === "admin") return <AdminDashboard />;
  if (["manager", "director", "finance"].includes(role)) {
    return <ManagerDashboard />;
  }
  return <EmployeeDashboard />;
}
