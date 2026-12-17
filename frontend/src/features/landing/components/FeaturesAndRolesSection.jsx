import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  ExternalLink,
  Radio,
  RotateCw,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import FlipCard from "../../../components/ui/FlipCard";
import { ROLE_WORKSPACES } from "../data/landingData";

export default function FeaturesAndRolesSection({
  activeRoleTab,
  setActiveRoleTab,
  setActiveModalImage,
}) {
  const prefersReducedMotion = useReducedMotion();
  const activeRole =
    ROLE_WORKSPACES.find((r) => r.id === activeRoleTab) || ROLE_WORKSPACES[0];

  return (
    <>
      {/* CORE FEATURES GRID */}
      <section
        id="features"
        className="py-20 border-t transition-colors bg-white border-[#E2DAD0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-forest-600/10 text-forest-700 border border-forest-600/20 inline-block mb-3 shadow-xs">
              Platform Features
            </span>
            <h2 className="font-manrope text-3xl sm:text-5xl font-extrabold tracking-tight text-forest-950">
              Engineered for absolute reimbursement clarity
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* FEATURE 1: AI VISION OCR EXTRACTION */}
            <FlipCard
              height="h-[440px]"
              ariaLabel="Flip Intelligent Receipt Scanning card for details"
              front={
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 p-2 rounded-2xl flex items-center justify-center shadow-md border transition-transform duration-300 group-hover:scale-105 overflow-hidden bg-white border-[#C2E2CE] text-[#0F5A33]">
                        <img
                          src="/assets/landing/feature-ocr-extract.png"
                          alt="AI OCR Extract Icon"
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow-sm scale-135 sm:scale-150"
                        />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-forest-600/15 text-forest-700 border border-forest-600/30">
                        Automated OCR
                      </span>
                    </div>
                    <h3 className="font-manrope text-2xl font-extrabold mb-2.5 text-forest-950">
                      Intelligent Receipt Scanning
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed font-normal text-forest-900/85">
                      Parses uploaded receipts and PDFs into structured fields including vendor, amount, GST split, and live FX conversion.
                    </p>
                  </div>
                  <div className="pt-3">
                    <div className="relative rounded-xl overflow-hidden border border-[#E2DAD0] shadow-sm mb-3">
                      <img
                        src="/assets/screenshots/ocr-receipt-scanner.png"
                        alt="OCR Scanner Preview"
                        loading="lazy"
                        className="w-full h-28 object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-medium text-forest-700">
                      <span>Hover or tap to inspect details</span>
                      <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
                    </div>
                  </div>
                </div>
              }
              back={
                <div className="h-full flex flex-col justify-between text-left">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                        AI Vision Insights
                      </span>
                      <ScanLine className="w-4 h-4 text-forest-700" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <h4 className="font-manrope text-xl font-extrabold text-forest-950">
                      Under 2-Second Extraction
                    </h4>
                    <p className="text-xs leading-relaxed text-forest-900/90">
                      Zero manual data entry. Uploaded receipts auto-populate title, total amount, live currency conversions, and GST tax codes.
                    </p>
                    <ul className="space-y-2 pt-1 text-xs font-medium">
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Live INR / USD / EUR FX Rates
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Multi-Format PDF &amp; Image Support
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Cloud Receipt Storage &amp; Approver Preview
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModalImage("/assets/screenshots/ocr-receipt-scanner.png");
                    }}
                    className="w-full py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all mt-4"
                  >
                    Expand Full Screenshot
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />

            {/* FEATURE 2: ENTERPRISE ACCESS CONTROLS */}
            <FlipCard
              height="h-[440px]"
              ariaLabel="Flip Enterprise Access Controls card for details"
              front={
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 p-2.5 rounded-2xl flex items-center justify-center shadow-md border transition-transform duration-300 group-hover:scale-105 overflow-hidden bg-white border-[#C2E2CE] text-[#0F5A33]">
                        <img
                          src="/assets/landing/feature-rbac-governance.png"
                          alt="RBAC Governance Seal"
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow-sm scale-135 sm:scale-150"
                        />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-forest-600/15 text-forest-700 border border-forest-600/30">
                        Role Security
                      </span>
                    </div>
                    <h3 className="font-manrope text-2xl font-extrabold mb-2.5 text-forest-950">
                      Enterprise Access Controls
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed font-normal text-forest-900/85">
                      Strict scope isolation and granular permission matrices across 5 dedicated corporate roles with immutable audit logs.
                    </p>
                  </div>
                  <div className="pt-3">
                    <div className="relative rounded-xl overflow-hidden border border-[#E2DAD0] shadow-sm mb-3">
                      <img
                        src="/assets/screenshots/admin-approval-rules.png"
                        alt="Admin Approval Rules Preview"
                        loading="lazy"
                        className="w-full h-28 object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-medium text-forest-700">
                      <span>Hover or tap to inspect details</span>
                      <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
                    </div>
                  </div>
                </div>
              }
              back={
                <div className="h-full flex flex-col justify-between text-left">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                        Governance Matrix
                      </span>
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h4 className="font-manrope text-xl font-extrabold text-forest-950">
                      5-Tier Role Isolation
                    </h4>
                    <p className="text-xs leading-relaxed text-forest-900/90">
                      Dedicated portals for Employee, Manager, Director, Finance, and Admin with threshold routing logic.
                    </p>
                    <ul className="space-y-2 pt-1 text-xs font-medium">
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Threshold-Based Approval Chains
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Finance GST Audit &amp; Payout Workflow
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Full Immutable Audit Trail
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModalImage("/assets/screenshots/admin-approval-rules.png");
                    }}
                    className="w-full py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all mt-4"
                  >
                    Expand Full Screenshot
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />

            {/* FEATURE 3: REAL-TIME STATUS SYNC */}
            <FlipCard
              height="h-[440px]"
              ariaLabel="Flip Real-Time Status Sync card for details"
              front={
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 p-2 rounded-2xl flex items-center justify-center shadow-md border transition-transform duration-300 group-hover:scale-105 overflow-hidden bg-white border-[#C2E2CE] text-[#0F5A33]">
                        <img
                          src="/assets/landing/feature-socket-push.png"
                          alt="Real-time Push Notification Icon"
                          loading="lazy"
                          className="w-full h-full object-contain drop-shadow-sm scale-135 sm:scale-150"
                        />
                      </div>
                      <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-forest-600/15 text-forest-700 border border-forest-600/30">
                        Instant Alerts
                      </span>
                    </div>
                    <h3 className="font-manrope text-2xl font-extrabold mb-2.5 text-forest-950">
                      Real-Time Status Sync
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed font-normal text-forest-900/85">
                      Zero polling overhead. Approvers and employees receive live push notifications the moment a claim moves.
                    </p>
                  </div>
                  <div className="pt-3">
                    <div className="relative rounded-xl overflow-hidden border border-[#E2DAD0] shadow-sm mb-3">
                      <img
                        src="/assets/screenshots/manager-approval-queue.png"
                        alt="Manager Queue Preview"
                        loading="lazy"
                        className="w-full h-28 object-cover object-top"
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-medium text-forest-700">
                      <span>Hover or tap to inspect details</span>
                      <RotateCw className="w-3.5 h-3.5 animate-spin-slow" />
                    </div>
                  </div>
                </div>
              }
              back={
                <div className="h-full flex flex-col justify-between text-left">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-700 border border-emerald-500/30">
                        Real-Time Sync Engine
                      </span>
                      <Radio className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h4 className="font-manrope text-xl font-extrabold text-forest-950">
                      Instant Status Updates
                    </h4>
                    <p className="text-xs leading-relaxed text-forest-900/90">
                      Approvers and employees receive instant real-time status updates without ever refreshing the page.
                    </p>
                    <ul className="space-y-2 pt-1 text-xs font-medium">
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Live Notification Badge Indicator
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Interactive Toast Notification Stack
                      </li>
                      <li className="flex items-center gap-2 text-forest-800">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Always-in-Sync Queue &amp; History
                      </li>
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveModalImage("/assets/screenshots/manager-approval-queue.png");
                    }}
                    className="w-full py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition-all mt-4"
                  >
                    Expand Full Screenshot
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              }
            />
          </div>
        </div>
      </section>

      {/* ROLE WORKSPACE SWITCHER */}
      <section
        id="roles"
        className="py-20 border-t bg-[#F7F4EF] border-[#E2DAD0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full bg-forest-600/10 text-forest-700 border border-forest-600/20 inline-flex items-center gap-2 mb-4 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" /> Role-Based Access
            </span>
            <h2 className="font-manrope text-3xl sm:text-4xl font-extrabold text-forest-950">
              Tailored experiences for every role
            </h2>
            <p className="mt-4 text-base text-forest-900/80 font-medium max-w-2xl mx-auto">
              Give your team exactly what they need—nothing more, nothing less. Specialized portals ensure focused execution across the entire company.
            </p>
          </div>

          {/* ACCESSIBLE ROLE TABLIST */}
          <div className="flex justify-center mb-10">
            <div
              role="tablist"
              aria-label="Role workspaces"
              className="p-1.5 rounded-full border flex flex-wrap items-center justify-center gap-1.5 bg-white border-[#E2DAD0] shadow-sm"
            >
              {ROLE_WORKSPACES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  role="tab"
                  id={`role-tab-${role.id}`}
                  aria-selected={activeRoleTab === role.id}
                  aria-controls={`role-panel-${role.id}`}
                  onClick={() => setActiveRoleTab(role.id)}
                  className={`px-5 py-2 rounded-full text-xs font-bold transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                    activeRoleTab === role.id
                      ? "bg-forest-700 text-white shadow-sm"
                      : "text-forest-900 hover:text-black font-semibold hover:bg-forest-50"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          {/* ACTIVE ROLE PANEL WITH TAILORED COPY & SMOOTH TRANSITION */}
          <div className="max-w-5xl mx-auto p-6 sm:p-8 rounded-2xl border bg-white border-[#E2DAD0] shadow-md">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole.id}
                id={`role-panel-${activeRole.id}`}
                role="tabpanel"
                aria-labelledby={`role-tab-${activeRole.id}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <div className="text-xs text-forest-700 font-bold uppercase tracking-wider mb-2">
                  Active Workspace: {activeRole.label}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-5 space-y-4">
                    <h3 className="font-manrope text-2xl font-bold text-forest-950">
                      {activeRole.heading}
                    </h3>
                    <p className="text-sm leading-relaxed text-forest-900/85">
                      {activeRole.description}
                    </p>
                    <ul className="space-y-2.5 pt-1 text-xs sm:text-sm font-medium text-forest-900">
                      {activeRole.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0 mt-0.5" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-7">
                    <button
                      type="button"
                      onClick={() => setActiveModalImage(activeRole.img)}
                      className="relative block w-full rounded-xl overflow-hidden border border-[#E2DAD0] group cursor-pointer shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                    >
                      <img
                        src={activeRole.img}
                        alt={activeRole.alt}
                        loading="lazy"
                        className="w-full h-auto object-cover group-hover:scale-102 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-forest-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-bold tracking-wider uppercase">
                        Click to Expand Full Screenshot
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}

