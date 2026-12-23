import { useEffect, useMemo, useState } from "react";
import ApprovalStepper from "./ApprovalStepper.jsx";
import Button from "../../../components/ui/Button.jsx";
import { SkeletonCard } from "../../../components/ui/Skeleton.jsx";
import { getApprovalRules, saveApprovalRules } from "../../../api/approvalService.js";
import { getCompanyPolicy, updateCompanyPolicy } from "../../../api/policyService.js";
import { useAuthContext } from "../../../context/AuthContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import {
  ArrowDown,
  ArrowUp,
  GitBranch,
  ListOrdered,
  Percent,
  Plus,
  X,
} from "lucide-react";

const ROLE_OPTIONS = ["manager", "finance", "director", "cfo", "admin"];

const RULE_TYPES = [
  {
    type: "sequential",
    label: "Sequential",
    icon: ListOrdered,
    desc: "Each role approves in order, one after another",
  },
  {
    type: "percentage",
    label: "Percentage",
    icon: Percent,
    desc: "All users of one role vote; a % threshold decides",
  },
  {
    type: "hybrid",
    label: "Hybrid",
    icon: GitBranch,
    desc: "High-value expenses escalate to an override approver",
  },
];

function moveItem(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  return next;
}

export default function RuleBuilder() {
  const { user } = useAuthContext();
  const { push } = useNotifications();

  const companyCurrency =
    user?.company?.currency || user?.base_currency || user?.currency || "INR";

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  const [ruleType, setRuleType] = useState("sequential");

  // sequential
  const [sequentialRoles, setSequentialRoles] = useState(["manager", "finance"]);
  const [roleToAdd, setRoleToAdd] = useState(ROLE_OPTIONS[0]);

  // percentage
  const [pctRole, setPctRole] = useState("manager");
  const [pctThreshold, setPctThreshold] = useState(60);

  // hybrid
  const [overrideRole, setOverrideRole] = useState("director");
  const [overrideThreshold, setOverrideThreshold] = useState(10000);
  const [defaultFlow, setDefaultFlow] = useState(["manager", "finance"]);
  const [hybridRoleToAdd, setHybridRoleToAdd] = useState(ROLE_OPTIONS[0]);

  // Expense policy limits
  const [policyCaps, setPolicyCaps] = useState({
    Travel: 25000,
    Food: 1500,
    Office: 10000,
    Other: 5000,
  });
  const [receiptThreshold, setReceiptThreshold] = useState(500);
  const [policySaving, setPolicySaving] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError("");

    getCompanyPolicy()
      .then((pol) => {
        if (!active || !pol) return;
        if (pol.categoryCaps) setPolicyCaps(pol.categoryCaps);
        if (pol.receiptRequiredAbove !== undefined) {
          setReceiptThreshold(pol.receiptRequiredAbove);
        }
      })
      .catch(() => {});

    getApprovalRules()
      .then((rule) => {
        if (!active || !rule) return;
        setRuleType(rule.type || "sequential");
        const cfg = rule.config || {};
        if (rule.type === "sequential") {
          setSequentialRoles(cfg.roles || cfg.sequence || ["manager", "finance"]);
        } else if (rule.type === "percentage") {
          setPctRole(cfg.approverRole || "manager");
          setPctThreshold(cfg.threshold ?? 60);
        } else if (rule.type === "hybrid") {
          setOverrideRole(cfg.overrideRole || "director");
          setOverrideThreshold(cfg.overrideThreshold ?? 10000);
          setDefaultFlow(cfg.defaultFlow || ["manager", "finance"]);
        }
      })
      .catch((err) => {
        if (!active) return;
        // 404 simply means no rule saved yet; surface real network/server errors
        if (err?.response?.status && err.response.status !== 404) {
          setLoadError(
            err?.response?.data?.error ||
              err?.response?.data?.message ||
              "Could not load existing rule. Showing defaults.",
          );
        }
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, []);

  function addSequentialRole() {
    if (!sequentialRoles.includes(roleToAdd)) {
      setSequentialRoles((prev) => [...prev, roleToAdd]);
    }
  }
  function removeSequentialRole(role) {
    setSequentialRoles((prev) => prev.filter((r) => r !== role));
  }

  function addHybridFlowRole() {
    if (!defaultFlow.includes(hybridRoleToAdd)) {
      setDefaultFlow((prev) => [...prev, hybridRoleToAdd]);
    }
  }
  function removeHybridFlowRole(role) {
    setDefaultFlow((prev) => prev.filter((r) => r !== role));
  }

  const payload = useMemo(() => {
    if (ruleType === "sequential") {
      return { type: "sequential", config: { roles: sequentialRoles } };
    }
    if (ruleType === "percentage") {
      return {
        type: "percentage",
        config: { approverRole: pctRole, threshold: Number(pctThreshold) },
      };
    }
    return {
      type: "hybrid",
      config: {
        overrideRole,
        overrideThreshold: Number(overrideThreshold),
        defaultFlow,
      },
    };
  }, [
    ruleType,
    sequentialRoles,
    pctRole,
    pctThreshold,
    overrideRole,
    overrideThreshold,
    defaultFlow,
  ]);

  const previewSteps = useMemo(() => {
    if (ruleType === "sequential") {
      return sequentialRoles.map((role, i) => ({
        step: i + 1,
        role: role.charAt(0).toUpperCase() + role.slice(1),
        status: "PENDING",
      }));
    }
    if (ruleType === "hybrid") {
      return defaultFlow.map((role, i) => ({
        step: i + 1,
        role: role.charAt(0).toUpperCase() + role.slice(1),
        status: "PENDING",
      }));
    }
    return [];
  }, [ruleType, sequentialRoles, defaultFlow]);

  async function handleSave() {
    setSaveLoading(true);
    setSaveMessage("");
    setSaveError("");
    try {
      if (ruleType === "sequential" && sequentialRoles.length === 0) {
        throw new Error("Add at least one approver role to the sequential chain");
      }
      if (
        ruleType === "percentage" &&
        (Number(pctThreshold) < 1 || Number(pctThreshold) > 100)
      ) {
        throw new Error("Approval threshold must be between 1% and 100%");
      }
      if (ruleType === "hybrid") {
        if (defaultFlow.length === 0) {
          throw new Error("Add at least one role to the default approval flow");
        }
        if (!Number(overrideThreshold) || Number(overrideThreshold) <= 0) {
          throw new Error("Override threshold must be greater than zero");
        }
      }

      await saveApprovalRules(payload);
      setSaveMessage("Approval rule saved");
      push({
        type: "expense_success",
        title: `Approval rule updated (${ruleType})`,
      });
    } catch (err) {
      setSaveError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          err.message ||
          "Failed to save rule",
      );
    } finally {
      setSaveLoading(false);
    }
  }

  async function handleSavePolicy() {
    setPolicySaving(true);
    try {
      await updateCompanyPolicy({
        categoryCaps: policyCaps,
        receiptRequiredAbove: Number(receiptThreshold || 0),
      });
      push({
        type: "expense_success",
        title: "Expense policy limits updated",
      });
    } catch (err) {
      setSaveError(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to save policy limits",
      );
    } finally {
      setPolicySaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-surface-500 mb-1">
          Workflow Builder / Approval Rules
        </p>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-manrope font-bold text-2xl sm:text-3xl text-forest-900">
            Approval Logic
          </h1>
          <Button loading={saveLoading} onClick={handleSave}>
            Save Rule
          </Button>
        </div>
        {loadError && (
          <p role="alert" className="text-sm text-amber-700 mt-2">
            {loadError}
          </p>
        )}
        {saveMessage && (
          <p role="status" className="text-sm text-emerald-700 mt-2 font-medium">
            {saveMessage}
          </p>
        )}
        {saveError && (
          <p role="alert" className="text-sm text-red-600 mt-2 font-medium">
            {saveError}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6">
        {/* Left column */}
        <div className="space-y-6">
          {/* Rule type picker */}
          <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card">
            <h2 className="font-manrope font-bold text-lg text-forest-900 mb-1">
              Approval Rule Type
            </h2>
            <p className="text-sm text-surface-500 mb-5">
              Choose how expenses are routed for approval
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {RULE_TYPES.map(({ type, label, icon: Icon, desc }) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setRuleType(type)}
                  aria-pressed={ruleType === type}
                  className={`text-left p-5 rounded-xl border-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                    ruleType === type
                      ? "border-forest-600 bg-forest-50/70"
                      : "border-surface-200 hover:border-forest-300 hover:bg-surface-100/50"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-3 ${
                      ruleType === type ? "text-forest-700" : "text-surface-500"
                    }`}
                  />
                  <p className="font-manrope font-semibold text-sm text-forest-900">
                    {label}
                  </p>
                  <p className="text-xs text-surface-500 mt-1">{desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sequential config */}
          {ruleType === "sequential" && (
            <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card">
              <h2 className="font-manrope font-bold text-lg text-forest-900 mb-1">
                Approval Chain
              </h2>
              <p className="text-sm text-surface-500 mb-5">
                Roles approve in this exact order — reorder steps with the arrows
              </p>

              <div className="space-y-2 mb-5">
                {sequentialRoles.map((role, i) => (
                  <div
                    key={role}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-surface-100 border border-surface-200"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-forest-700 text-white text-xs font-semibold flex items-center justify-center tabular-nums">
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-forest-900 capitalize">
                        {role}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={i === 0}
                        onClick={() =>
                          setSequentialRoles((prev) => moveItem(prev, i, -1))
                        }
                        aria-label={`Move ${role} up`}
                        className="p-1.5 rounded-lg text-surface-500 hover:text-forest-900 hover:bg-white disabled:opacity-30 transition-colors"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={i === sequentialRoles.length - 1}
                        onClick={() =>
                          setSequentialRoles((prev) => moveItem(prev, i, 1))
                        }
                        aria-label={`Move ${role} down`}
                        className="p-1.5 rounded-lg text-surface-500 hover:text-forest-900 hover:bg-white disabled:opacity-30 transition-colors"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSequentialRole(role)}
                        aria-label={`Remove ${role}`}
                        className="p-1.5 rounded-lg text-surface-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {sequentialRoles.length === 0 && (
                  <p className="text-sm text-surface-400">No roles added yet</p>
                )}
              </div>

              <div className="flex gap-2">
                <select
                  aria-label="Select role to add to sequential chain"
                  value={roleToAdd}
                  onChange={(e) => setRoleToAdd(e.target.value)}
                  className="bg-surface-100 border border-surface-200 rounded-xl px-4 py-2 text-sm text-forest-900 capitalize focus:outline-none focus:ring-2 focus:ring-forest-600"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <Button variant="secondary" size="sm" onClick={addSequentialRole}>
                  <Plus className="w-4 h-4" /> Add role
                </Button>
              </div>
            </div>
          )}

          {/* Percentage config */}
          {ruleType === "percentage" && (
            <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card space-y-5">
              <div>
                <h2 className="font-manrope font-bold text-lg text-forest-900 mb-1">
                  Voting Rule
                </h2>
                <p className="text-sm text-surface-500">
                  All active users with the chosen role vote; reaching the threshold approves the claim
                </p>
              </div>

              <div>
                <label
                  htmlFor="pct-approver-role"
                  className="block text-xs font-medium text-forest-700 mb-2"
                >
                  Approver role
                </label>
                <select
                  id="pct-approver-role"
                  value={pctRole}
                  onChange={(e) => setPctRole(e.target.value)}
                  className="w-full sm:w-64 bg-surface-100 border border-surface-200 rounded-xl px-4 py-2.5 text-sm text-forest-900 capitalize focus:outline-none focus:ring-2 focus:ring-forest-600"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="pct-threshold-slider"
                    className="text-xs font-medium text-forest-700"
                  >
                    Approval threshold
                  </label>
                  <span className="font-manrope font-bold text-2xl text-forest-900 tabular-nums">
                    {pctThreshold}%
                  </span>
                </div>
                <input
                  id="pct-threshold-slider"
                  type="range"
                  min={1}
                  max={100}
                  value={pctThreshold}
                  onChange={(e) => setPctThreshold(Number(e.target.value))}
                  className="w-full accent-forest-600 cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* Hybrid config */}
          {ruleType === "hybrid" && (
            <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card space-y-5">
              <div>
                <h2 className="font-manrope font-bold text-lg text-forest-900 mb-1">
                  Hybrid Escalation Rule
                </h2>
                <p className="text-sm text-surface-500">
                  Claims above the threshold route directly to the override role; smaller claims follow the default flow
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="hybrid-override-role"
                    className="block text-xs font-medium text-forest-700 mb-2"
                  >
                    Override role
                  </label>
                  <select
                    id="hybrid-override-role"
                    value={overrideRole}
                    onChange={(e) => setOverrideRole(e.target.value)}
                    className="w-full bg-surface-100 border border-surface-200 rounded-xl px-4 py-2.5 text-sm text-forest-900 capitalize focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="hybrid-threshold-amount"
                    className="block text-xs font-medium text-forest-700 mb-2"
                  >
                    Override threshold ({companyCurrency})
                  </label>
                  <input
                    id="hybrid-threshold-amount"
                    type="number"
                    min={1}
                    value={overrideThreshold}
                    onChange={(e) => setOverrideThreshold(Number(e.target.value))}
                    className="w-full bg-surface-100 border border-surface-200 rounded-xl px-4 py-2.5 text-sm text-forest-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-forest-700 mb-2">
                  Default approval flow (claims below threshold)
                </p>
                <div className="space-y-2 mb-4">
                  {defaultFlow.map((role, i) => (
                    <div
                      key={role}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-surface-100 border border-surface-200"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-forest-700 text-white text-xs font-semibold flex items-center justify-center tabular-nums">
                          {i + 1}
                        </span>
                        <span className="text-sm font-medium text-forest-900 capitalize">
                          {role}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={i === 0}
                          onClick={() =>
                            setDefaultFlow((prev) => moveItem(prev, i, -1))
                          }
                          aria-label={`Move ${role} up`}
                          className="p-1.5 rounded-lg text-surface-500 hover:text-forest-900 hover:bg-white disabled:opacity-30 transition-colors"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={i === defaultFlow.length - 1}
                          onClick={() =>
                            setDefaultFlow((prev) => moveItem(prev, i, 1))
                          }
                          aria-label={`Move ${role} down`}
                          className="p-1.5 rounded-lg text-surface-500 hover:text-forest-900 hover:bg-white disabled:opacity-30 transition-colors"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHybridFlowRole(role)}
                          aria-label={`Remove ${role}`}
                          className="p-1.5 rounded-lg text-surface-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {defaultFlow.length === 0 && (
                    <p className="text-sm text-surface-400">No roles added yet</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <select
                    aria-label="Select role to add to default hybrid flow"
                    value={hybridRoleToAdd}
                    onChange={(e) => setHybridRoleToAdd(e.target.value)}
                    className="bg-surface-100 border border-surface-200 rounded-xl px-4 py-2 text-sm text-forest-900 capitalize focus:outline-none focus:ring-2 focus:ring-forest-600"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <Button variant="secondary" size="sm" onClick={addHybridFlowRole}>
                    <Plus className="w-4 h-4" /> Add role
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Expense Policy Limits */}
          <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-manrope font-bold text-lg text-forest-900 mb-1">
                  Expense Policy Limits
                </h2>
                <p className="text-sm text-surface-500">
                  Set per-category spending caps ({companyCurrency}) and mandatory receipt thresholds
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                loading={policySaving}
                onClick={handleSavePolicy}
              >
                Save Policy Limits
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {["Travel", "Food", "Office", "Other"].map((cat) => (
                <div key={cat}>
                  <label
                    htmlFor={`cap-${cat}`}
                    className="block text-xs font-medium text-forest-700 mb-1.5"
                  >
                    {cat} cap ({companyCurrency})
                  </label>
                  <input
                    id={`cap-${cat}`}
                    type="number"
                    min={0}
                    value={policyCaps[cat] ?? 0}
                    onChange={(e) =>
                      setPolicyCaps((prev) => ({
                        ...prev,
                        [cat]: Number(e.target.value),
                      }))
                    }
                    className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                </div>
              ))}
            </div>

            <div className="max-w-xs">
              <label
                htmlFor="receipt-threshold"
                className="block text-xs font-medium text-forest-700 mb-1.5"
              >
                Receipt required above ({companyCurrency})
              </label>
              <input
                id="receipt-threshold"
                type="number"
                min={0}
                value={receiptThreshold}
                onChange={(e) => setReceiptThreshold(Number(e.target.value))}
                className="w-full bg-surface-100 border border-surface-200 rounded-xl px-3.5 py-2 text-sm text-forest-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-forest-600"
              />
            </div>
          </div>
        </div>

        {/* Right column: Live Preview */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-surface-200 shadow-card sticky top-20">
            <h3 className="font-manrope font-bold text-sm text-forest-900 mb-4">
              Live Workflow Preview
            </h3>

            {ruleType === "percentage" ? (
              <div className="rounded-xl bg-surface-100 p-4 text-sm text-forest-900 space-y-1.5">
                <p className="font-semibold capitalize">{pctRole} voting pool</p>
                <p className="text-xs text-surface-500 tabular-nums">
                  Claim is approved once at least{" "}
                  <strong className="text-forest-900">{pctThreshold}%</strong> of{" "}
                  <span className="capitalize">{pctRole}</span> approvers approve.
                </p>
              </div>
            ) : (
              <>
                {ruleType === "hybrid" && (
                  <div className="mb-4 p-3 rounded-xl bg-forest-50 border border-forest-100 text-xs text-forest-800 tabular-nums">
                    Claims &ge;{" "}
                    <strong>
                      {companyCurrency}{" "}
                      {Number(overrideThreshold || 0).toLocaleString("en-US")}
                    </strong>{" "}
                    escalate directly to{" "}
                    <strong className="capitalize">{overrideRole}</strong>.
                  </div>
                )}
                <ApprovalStepper steps={previewSteps} variant="full" />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
