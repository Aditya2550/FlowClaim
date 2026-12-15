import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "../data/landingData";
// import { CheckCircle2 } from "lucide-react";
// import { PRICING_TIERS } from "../data/landingData";

export default function WorkflowPricingFaqSection({
  openFaqIndex,
  setOpenFaqIndex,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* HOW IT WORKS (3 STEPS) */}
      <section
        id="how-it-works"
        className="py-20 border-t bg-white border-[#E2DAD0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-forest-600/10 text-forest-700 border border-forest-600/20 inline-block mb-3">
              Automated Process
            </span>
            <h2 className="font-manrope text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
              Three Simple Steps to Reimbursement
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* STEP 1 */}
            <div className="p-6 sm:p-7 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 group bg-[#FAF8F5] border-[#E2DAD0] shadow-sm hover:shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-forest-700 text-white shadow-xs">
                    Step 01
                  </span>
                  <span className="text-[11px] font-bold text-forest-700 uppercase tracking-wider">
                    AI OCR Scan
                  </span>
                </div>

                <div className="my-5 h-44 sm:h-48 w-full rounded-2xl border flex items-center justify-center p-4 overflow-hidden relative transition-colors bg-white border-[#E2DAD0] shadow-xs">
                  <img
                    src="/assets/landing/hero-ocr-visual.png"
                    alt="Snap and OCR Scan"
                    loading="lazy"
                    className="h-32 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <h3 className="font-manrope text-xl sm:text-2xl font-extrabold mb-2.5 text-forest-950">
                  Snap &amp; OCR Scan
                </h3>
                <p className="text-sm leading-relaxed text-forest-900/85">
                  Drop a receipt photo or PDF. AI vision auto-extracts merchant, date, total amount, live FX rate, and GST split in under 2 seconds.
                </p>
              </div>
            </div>

            {/* STEP 2 */}
            <div className="p-6 sm:p-7 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 group bg-[#FAF8F5] border-[#E2DAD0] shadow-sm hover:shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-forest-700 text-white shadow-xs">
                    Step 02
                  </span>
                  <span className="text-[11px] font-bold text-forest-700 uppercase tracking-wider">
                    Smart Routing
                  </span>
                </div>

                <div className="my-5 h-44 sm:h-48 w-full rounded-2xl border flex items-center justify-center p-4 overflow-hidden relative transition-colors bg-white border-[#E2DAD0] shadow-xs">
                  <img
                    src="/assets/landing/workflow-step2-approval.png"
                    alt="Smart Approval Routing"
                    loading="lazy"
                    className="h-36 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <h3 className="font-manrope text-xl sm:text-2xl font-extrabold mb-2.5 text-forest-950">
                  Smart Approval Routing
                </h3>
                <p className="text-sm leading-relaxed text-forest-900/85">
                  Claims route automatically to direct managers or directors based on your organization&apos;s configured spending threshold rules.
                </p>
              </div>
            </div>

            {/* STEP 3 */}
            <div className="p-6 sm:p-7 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 group bg-[#FAF8F5] border-[#E2DAD0] shadow-sm hover:shadow-md">
              <div>
                <div className="flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-forest-700 text-white shadow-xs">
                    Step 03
                  </span>
                  <span className="text-[11px] font-bold text-forest-700 uppercase tracking-wider">
                    Audit &amp; Payout
                  </span>
                </div>

                <div className="my-5 h-44 sm:h-48 w-full rounded-2xl border flex items-center justify-center p-4 overflow-hidden relative transition-colors bg-white border-[#E2DAD0] shadow-xs">
                  <img
                    src="/assets/landing/workflow-step3-payout.png"
                    alt="Finance Audit and Payout"
                    loading="lazy"
                    className="h-32 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                <h3 className="font-manrope text-xl sm:text-2xl font-extrabold mb-2.5 text-forest-950">
                  Finance Audit &amp; Payout
                </h3>
                <p className="text-sm leading-relaxed text-forest-900/85">
                  Finance verifies tax eligibility, exports audit-ready CSV reports, and records reimbursement disbursement with full audit trail logs.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRANSPARENT PRICING & ENTERPRISE DEMO SECTION (Uncomment when ready to launch billing)
      <section
        id="pricing"
        className="py-20 border-t bg-[#F7F4EF] border-[#E2DAD0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-forest-600/10 text-forest-700 border border-forest-600/20 inline-block mb-3">
              Simple Pricing
            </span>
            <h2 className="font-manrope text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
              Start free, scale with your finance team
            </h2>
            <p className="mt-3 text-base text-forest-900/80 font-medium">
              Transparent plans with zero hidden implementation fees. Upgrade or talk to sales whenever you need custom workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`p-7 sm:p-8 rounded-3xl border flex flex-col justify-between transition-all ${
                  tier.highlighted
                    ? "bg-forest-950 text-white border-forest-800 shadow-2xl shadow-forest-950/20 lg:-translate-y-2"
                    : "bg-white text-forest-950 border-[#E2DAD0] shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <h3 className="font-manrope text-xl font-extrabold">
                      {tier.name}
                    </h3>
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                        tier.highlighted
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "bg-forest-600/10 text-forest-700 border border-forest-600/20"
                      }`}
                    >
                      {tier.badge}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="font-manrope text-4xl font-extrabold tracking-tight">
                      {tier.price}
                    </span>
                    <span
                      className={`text-xs font-semibold ${
                        tier.highlighted ? "text-forest-200" : "text-forest-900/70"
                      }`}
                    >
                      {tier.period}
                    </span>
                  </div>

                  <p
                    className={`text-sm leading-relaxed mb-6 ${
                      tier.highlighted ? "text-forest-100/90" : "text-forest-900/80"
                    }`}
                  >
                    {tier.description}
                  </p>

                  <ul className="space-y-3 text-xs sm:text-sm font-medium mb-8">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            tier.highlighted ? "text-emerald-400" : "text-forest-700"
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {tier.ctaTo ? (
                  <Link
                    to={tier.ctaTo}
                    className={`w-full py-3.5 px-6 rounded-full font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 ${
                      tier.highlighted
                        ? "bg-white text-forest-950 hover:bg-forest-50 shadow-lg"
                        : "bg-forest-700 text-white hover:bg-forest-800 shadow-md"
                    }`}
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <a
                    href={tier.ctaHref}
                    className="w-full py-3.5 px-6 rounded-full font-extrabold text-sm flex items-center justify-center gap-2 transition-all active:scale-95 border border-forest-900/20 text-forest-950 hover:bg-forest-900/5"
                  >
                    <span>{tier.ctaLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
      */}

      {/* EMPLOYEE SUCCESS CTA BANNER (STANDARDIZED PILL CTA) */}
      <section className="py-16 border-t bg-[#F3EEE6] border-[#E2DAD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl border shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 bg-white border-[#E2DAD0]">
            <div className="space-y-4 max-w-xl text-left z-10">
              <span className="text-xs font-semibold uppercase tracking-wider px-3.5 py-1 rounded-full bg-[#E8F4EC] text-[#0F5A33] border border-[#C2E2CE] inline-block">
                Instant Employee Satisfaction
              </span>
              <h2 className="font-manrope text-3xl sm:text-4xl font-extrabold tracking-tight text-forest-950">
                Transform corporate reimbursements from hours to seconds
              </h2>
              <p className="text-sm leading-relaxed text-forest-900/85 font-medium">
                Empower your financial team with automated OCR verification, granular role governance, and audit-ready CSV exports.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center gap-4">
                <Link
                  to="/signup"
                  className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-sm shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 group"
                >
                  <span>Get Started Free Now</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="relative shrink-0 z-10">
              <img
                src="/assets/landing/cta-employee-success.png"
                alt="Employee Reimbursement Success"
                loading="lazy"
                className="w-56 sm:w-64 h-auto object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ACCESSIBLE FAQ ACCORDION */}
      <section
        id="faq"
        className="py-20 border-t bg-[#F7F4EF] border-[#E2DAD0]"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-wider px-4 py-1.5 rounded-full bg-[#E8F4EC] text-[#0F5A33] border border-[#C2E2CE] inline-block mb-3">
              Frequently Asked Questions
            </span>
            <h2 className="font-manrope text-3xl sm:text-4xl font-extrabold text-forest-950">
              Everything you need to know about FlowClaim
            </h2>
            <p className="mt-3 text-sm font-medium text-forest-900/80">
              Got questions about receipt OCR, approval threshold routing, or audit exports? We have answers.
            </p>
          </div>

          <div className="space-y-4">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-button-${index}`;

              return (
                <div
                  key={faq.q}
                  className="rounded-2xl border transition-all overflow-hidden bg-white border-[#E2DAD0] shadow-xs"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                    className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 font-manrope font-bold text-base sm:text-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600"
                  >
                    <span className="text-forest-950">{faq.q}</span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-300 bg-[#E8F4EC] text-[#0F5A33] border border-[#C2E2CE] ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-6 sm:px-6 sm:pb-6 text-sm leading-relaxed border-t pt-4 text-forest-900/85 border-[#EFEBE4]">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

