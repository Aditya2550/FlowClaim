import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  Copy,
  Pencil,
  Search,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from "lucide-react";
import {
  createUser,
  getUsers,
  updateUser,
} from "../api/userService.js";
import { useAuthContext } from "../context/AuthContext.jsx";
import { useNotifications } from "../context/NotificationContext.jsx";
import Button from "../components/ui/Button.jsx";
import Modal from "../components/ui/Modal.jsx";
import StatCard from "../components/ui/StatCard.jsx";
import { SkeletonRow, SkeletonStatCard } from "../components/ui/Skeleton.jsx";

const ROLES = [
  { value: "employee", label: "Employee" },
  { value: "manager", label: "Manager" },
  { value: "director", label: "Director" },
  { value: "finance", label: "Finance" },
  { value: "cfo", label: "CFO" },
  { value: "admin", label: "Admin" },
];

const DEPARTMENT_SUGGESTIONS = [
  "Engineering",
  "Sales",
  "Operations",
  "Finance",
  "Product",
  "Marketing",
  "Human Resources",
];

const ROLE_RANK = {
  admin: 1,
  cfo: 2,
  director: 3,
  finance: 4,
  manager: 5,
  employee: 6,
};

const ROLE_BADGE_CLASS = {
  admin: "bg-forest-50 text-forest-700 border border-forest-200",
  cfo: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  director: "bg-blue-50 text-blue-700 border border-blue-200",
  finance: "bg-teal-50 text-teal-700 border border-teal-200",
  manager: "bg-amber-50 text-amber-700 border border-amber-200",
  employee: "bg-slate-100 text-slate-700 border border-slate-200",
};

function getInitials(name) {
  if (!name) return "U";
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function UsersManagementPage() {
  const { user: currentUser } = useAuthContext();
  const { push } = useNotifications();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("hierarchy"); // "hierarchy" | "department" | "name" | "claims"

  // Invite modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    name: "",
    email: "",
    role: "employee",
    department: "",
    manager_id: "",
    password: "",
  });
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState("");
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
    department: "",
    manager_id: "",
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await getUsers();
      setUsers(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to load team members",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const activeUsers = useMemo(
    () => users.filter((u) => u.is_active !== false),
    [users],
  );

  const departmentCount = useMemo(() => {
    const set = new Set(
      users.map((u) => (u.department || "").trim()).filter(Boolean),
    );
    return set.size;
  }, [users]);

  const filteredUsers = useMemo(() => {
    const filtered = users.filter((u) => {
      if (roleFilter !== "all" && String(u.role).toLowerCase() !== roleFilter) {
        return false;
      }
      if (statusFilter === "active" && u.is_active === false) return false;
      if (statusFilter === "inactive" && u.is_active !== false) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = [u.name, u.email, u.department, u.role, u.manager_name]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      // Always keep active users above deactivated users
      const activeA = a.is_active !== false ? 0 : 1;
      const activeB = b.is_active !== false ? 0 : 1;
      if (activeA !== activeB) return activeA - activeB;

      const nameA = String(a.name || "");
      const nameB = String(b.name || "");
      const deptA = String(a.department || "zzz");
      const deptB = String(b.department || "zzz");
      const rankA = ROLE_RANK[String(a.role || "").toLowerCase()] ?? 99;
      const rankB = ROLE_RANK[String(b.role || "").toLowerCase()] ?? 99;

      if (sortBy === "department") {
        const deptCmp = deptA.localeCompare(deptB);
        if (deptCmp !== 0) return deptCmp;
        if (rankA !== rankB) return rankA - rankB;
        return nameA.localeCompare(nameB);
      }

      if (sortBy === "name") {
        return nameA.localeCompare(nameB);
      }

      if (sortBy === "claims") {
        const diff = Number(b.expense_count || 0) - Number(a.expense_count || 0);
        if (diff !== 0) return diff;
        return nameA.localeCompare(nameB);
      }

      // Default: Hierarchy (Role seniority -> Department -> Name)
      if (rankA !== rankB) return rankA - rankB;
      const deptCmp = deptA.localeCompare(deptB);
      if (deptCmp !== 0) return deptCmp;
      return nameA.localeCompare(nameB);
    });
  }, [users, roleFilter, statusFilter, searchQuery, sortBy]);

  async function handleInviteSubmit(e) {
    e.preventDefault();
    setInviteError("");
    if (!inviteForm.name.trim()) return setInviteError("Full name is required");
    if (!inviteForm.email.trim()) return setInviteError("Email is required");

    setInviteLoading(true);
    try {
      const res = await createUser({
        name: inviteForm.name.trim(),
        email: inviteForm.email.trim(),
        role: inviteForm.role,
        department: inviteForm.department.trim() || null,
        manager_id: inviteForm.manager_id || null,
        password: inviteForm.password.trim() || undefined,
      });

      await loadUsers();
      push({
        type: "expense_success",
        title: `${inviteForm.name.trim()} added to your workspace`,
      });

      if (res?.temporaryPassword) {
        setCreatedCredentials({
          name: inviteForm.name.trim(),
          email: inviteForm.email.trim().toLowerCase(),
          password: res.temporaryPassword,
        });
      } else {
        setInviteOpen(false);
      }

      setInviteForm({
        name: "",
        email: "",
        role: "employee",
        department: "",
        manager_id: "",
        password: "",
      });
    } catch (err) {
      setInviteError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to create user",
      );
    } finally {
      setInviteLoading(false);
    }
  }

  function openEditModal(target) {
    setEditTarget(target);
    setEditError("");
    setEditForm({
      name: target.name || "",
      email: target.email || "",
      password: "",
      role: String(target.role || "employee").toLowerCase(),
      department: target.department || "",
      manager_id: target.manager_id || "",
    });
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editTarget) return;
    setEditError("");
    setEditLoading(true);
    try {
      await updateUser(editTarget.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        ...(editForm.password.trim() ? { password: editForm.password.trim() } : {}),
        role: editForm.role,
        department: editForm.department.trim() || null,
        manager_id: editForm.manager_id || null,
      });
      await loadUsers();
      push({
        type: "expense_success",
        title: `Updated ${editForm.name.trim()}`,
      });
      setEditTarget(null);
    } catch (err) {
      setEditError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to update user",
      );
    } finally {
      setEditLoading(false);
    }
  }

  async function handleToggleActive(target) {
    setTogglingId(target.id);
    setError("");
    try {
      const nextActive = target.is_active === false;
      await updateUser(target.id, { is_active: nextActive });
      await loadUsers();
      push({
        type: "expense_success",
        title: nextActive
          ? `${target.name} reactivated`
          : `${target.name} deactivated`,
      });
    } catch (err) {
      setError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to update user status",
      );
    } finally {
      setTogglingId(null);
    }
  }

  function copyTempPassword() {
    if (!createdCredentials?.password) return;
    navigator.clipboard?.writeText(createdCredentials.password);
    setCopiedPwd(true);
    setTimeout(() => setCopiedPwd(false), 2000);
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-manrope font-bold text-2xl text-forest-900">
            Team &amp; Users
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Invite employees, assign departments and reporting managers, and manage role access
          </p>
        </div>

        <Button
          onClick={() => {
            setCreatedCredentials(null);
            setInviteError("");
            setInviteOpen(true);
          }}
        >
          <UserPlus className="w-4 h-4" />
          Invite Member
        </Button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {loading ? (
          <>
            <SkeletonStatCard />
            <SkeletonStatCard />
            <SkeletonStatCard />
          </>
        ) : (
          <>
            <StatCard
              title="Total Members"
              value={String(users.length)}
              subtitle={`${users.length - activeUsers.length} deactivated`}
              icon={Users}
              accent="emerald"
            />
            <StatCard
              title="Active Users"
              value={String(activeUsers.length)}
              subtitle="Can sign in and submit or approve"
              icon={UserCheck}
              accent="blue"
            />
            <StatCard
              title="Departments"
              value={String(departmentCount)}
              subtitle={
                departmentCount > 0
                  ? "Assigned across team"
                  : "Assign departments in Edit"
              }
              icon={Building2}
              accent="indigo"
            />
          </>
        )}
      </div>

      {error && (
        <div role="alert" className="ethereal-card text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Search & Filters */}
      <div className="ethereal-card !p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, department, or manager..."
            className="w-full bg-surface-100 rounded-xl pl-9 pr-3 py-2 text-xs text-forest-900 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-forest-500/20"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          className="bg-surface-100 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 outline-none"
        >
          <option value="all">All roles</option>
          {ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          className="bg-surface-100 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 outline-none"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort team members"
          className="bg-surface-100 rounded-xl px-3 py-2 text-xs font-medium text-forest-900 outline-none"
        >
          <option value="hierarchy">Sort: Hierarchy (Role)</option>
          <option value="department">Sort: Department</option>
          <option value="name">Sort: Name (A–Z)</option>
          <option value="claims">Sort: Most Claims</option>
        </select>
      </div>

      {/* Team Table */}
      <div className="ethereal-card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[740px]">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-100/70">
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-5 py-3">
                  Member
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Role
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Department
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Reports to
                </th>
                <th scope="col" className="text-right text-xs font-medium text-slate-500 px-4 py-3">
                  Claims
                </th>
                <th scope="col" className="text-left text-xs font-medium text-slate-500 px-4 py-3">
                  Status
                </th>
                <th scope="col" className="text-right text-xs font-medium text-slate-500 px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {loading ? (
                <tr>
                  <td colSpan={7}>
                    <SkeletonRow />
                    <SkeletonRow />
                    <SkeletonRow />
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-500">
                    No team members match your filters
                  </td>
                </tr>
              ) : (
                filteredUsers.map((member) => {
                  const isSelf = member.id === currentUser?.id;
                  const isActive = member.is_active !== false;
                  const roleKey = String(member.role || "employee").toLowerCase();

                  return (
                    <tr
                      key={member.id}
                      className={`bg-white transition-colors hover:bg-surface-100/50 ${
                        !isActive ? "opacity-65" : ""
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-forest-700 text-white flex items-center justify-center font-manrope font-semibold text-xs shrink-0">
                            {getInitials(member.name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-forest-900 truncate">
                              {member.name}
                              {isSelf && (
                                <span className="ml-1.5 text-[11px] font-medium text-slate-400">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium capitalize ${
                            ROLE_BADGE_CLASS[roleKey] || ROLE_BADGE_CLASS.employee
                          }`}
                        >
                          {roleKey}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-sm text-forest-900">
                        {member.department || (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-sm text-forest-900">
                        {member.manager_name || (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-sm text-right font-medium text-forest-900 tabular-nums">
                        {member.expense_count ?? 0}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-500 border border-slate-200"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-emerald-500" : "bg-slate-400"
                            }`}
                          />
                          {isActive ? "Active" : "Deactivated"}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(member)}
                            aria-label={`Edit ${member.name}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-forest-900 hover:bg-surface-100 transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {!isSelf && (
                            <button
                              type="button"
                              disabled={togglingId === member.id}
                              onClick={() => handleToggleActive(member)}
                              aria-label={
                                isActive
                                  ? `Deactivate ${member.name}`
                                  : `Reactivate ${member.name}`
                              }
                              title={
                                isActive
                                  ? "Deactivate user (preserves expense history)"
                                  : "Reactivate user"
                              }
                              className={`p-1.5 rounded-lg transition-colors disabled:opacity-40 ${
                                isActive
                                  ? "text-slate-500 hover:text-red-600 hover:bg-red-50"
                                  : "text-emerald-600 hover:bg-emerald-50"
                              }`}
                            >
                              {isActive ? (
                                <UserX className="w-4 h-4" />
                              ) : (
                                <UserCheck className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invite Member Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => {
          setInviteOpen(false);
          setCreatedCredentials(null);
        }}
        title={createdCredentials ? "Member Account Created" : "Invite Team Member"}
        size="md"
      >
        {createdCredentials ? (
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              Share these temporary sign-in credentials with{" "}
              <strong className="text-forest-900">{createdCredentials.name}</strong>.
            </p>
            <div className="rounded-xl bg-surface-100 border border-surface-200 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Email</span>
                <span className="font-mono font-semibold text-forest-900">
                  {createdCredentials.email}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Temporary Password</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-semibold text-forest-900">
                    {createdCredentials.password}
                  </span>
                  <button
                    type="button"
                    onClick={copyTempPassword}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-surface-200 text-forest-700 hover:bg-forest-50 text-[11px] font-semibold"
                  >
                    {copiedPwd ? (
                      <>
                        <Check className="w-3 h-3" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                onClick={() => {
                  setInviteOpen(false);
                  setCreatedCredentials(null);
                }}
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleInviteSubmit} className="space-y-4">
            {inviteError && (
              <div role="alert" className="text-xs text-red-600 bg-red-50 rounded-xl px-3.5 py-2.5">
                {inviteError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="invite-name" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Full name
                </label>
                <input
                  id="invite-name"
                  required
                  value={inviteForm.name}
                  onChange={(e) => setInviteForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Alex Morgan"
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>

              <div>
                <label htmlFor="invite-email" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Work email
                </label>
                <input
                  id="invite-email"
                  type="email"
                  required
                  value={inviteForm.email}
                  onChange={(e) => setInviteForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="alex@company.com"
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="invite-role" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Role
                </label>
                <select
                  id="invite-role"
                  value={inviteForm.role}
                  onChange={(e) => setInviteForm((f) => ({ ...f, role: e.target.value }))}
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="invite-dept" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Department
                </label>
                <input
                  id="invite-dept"
                  list="department-suggestions"
                  value={inviteForm.department}
                  onChange={(e) =>
                    setInviteForm((f) => ({ ...f, department: e.target.value }))
                  }
                  placeholder="Engineering, Sales..."
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                />
                <datalist id="department-suggestions">
                  {DEPARTMENT_SUGGESTIONS.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="invite-manager" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Reporting manager (optional)
                </label>
                <select
                  id="invite-manager"
                  value={inviteForm.manager_id}
                  onChange={(e) =>
                    setInviteForm((f) => ({ ...f, manager_id: e.target.value }))
                  }
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                >
                  <option value="">None</option>
                  {activeUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="invite-password" className="block text-xs font-medium text-forest-700 mb-1.5">
                  Password (leave blank to auto-generate)
                </label>
                <input
                  id="invite-password"
                  type="password"
                  value={inviteForm.password}
                  onChange={(e) =>
                    setInviteForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder="Auto-generated if empty"
                  className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={() => setInviteOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={inviteLoading}>
                Create Account
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Edit Member Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title={editTarget ? `Edit ${editTarget.name}` : "Edit Member"}
        size="md"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          {editError && (
            <div role="alert" className="text-xs text-red-600 bg-red-50 rounded-xl px-3.5 py-2.5">
              {editError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-name" className="block text-xs font-medium text-forest-700 mb-1.5">
                Full name
              </label>
              <input
                id="edit-name"
                required
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>

            <div>
              <label htmlFor="edit-email" className="block text-xs font-medium text-forest-700 mb-1.5">
                Work email
              </label>
              <input
                id="edit-email"
                type="email"
                required
                value={editForm.email}
                onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-role" className="block text-xs font-medium text-forest-700 mb-1.5">
                Role
              </label>
              <select
                id="edit-role"
                disabled={editTarget?.id === currentUser?.id}
                value={editForm.role}
                onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600 disabled:opacity-60"
              >
                {ROLES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-dept" className="block text-xs font-medium text-forest-700 mb-1.5">
                Department
              </label>
              <input
                id="edit-dept"
                list="department-suggestions"
                value={editForm.department}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, department: e.target.value }))
                }
                placeholder="Engineering, Sales..."
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-manager" className="block text-xs font-medium text-forest-700 mb-1.5">
              Reporting manager
            </label>
            <select
              id="edit-manager"
              value={editForm.manager_id}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, manager_id: e.target.value }))
              }
              className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
            >
              <option value="">None</option>
              {activeUsers
                .filter((u) => u.id !== editTarget?.id)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
            </select>
          </div>

          <div>
            <label htmlFor="edit-password" className="block text-xs font-medium text-forest-700 mb-1.5">
              New password (leave blank to keep current)
            </label>
            <input
              id="edit-password"
              type="password"
              value={editForm.password}
              onChange={(e) =>
                setEditForm((f) => ({ ...f, password: e.target.value }))
              }
              placeholder="Min. 6 characters"
              className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 outline-none focus:ring-2 focus:ring-forest-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={editLoading}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

