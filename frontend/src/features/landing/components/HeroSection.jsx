import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileCheck2,
  FileText,
  Globe,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { HERO_METRICS } from "../data/landingData";

const METRIC_ICONS = [Zap, ShieldCheck, Globe, FileCheck2];

const letterContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.18,
    },
  },
};

const letterVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function HeroSection({ scrollToSection }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="pt-6 pb-14 md:pt-8 md:pb-20">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* ROUNDED HERO CANVAS FRAME WITH DOCKED METRICS BAR */}
        <div className="relative overflow-hidden rounded-3xl sm:rounded-[40px] border shadow-2xl transition-all duration-300 flex flex-col justify-between bg-[#FAF7F2] border-[#E5DDD2] shadow-forest-900/10">
          {/* PORTRAIT BLUR BACKGROUND IMAGE WITH ADAPTIVE GRADIENT MASK */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <img
              src="/assets/landing/hero-cinematic-bg.png"
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover object-right-bottom scale-105 opacity-60 transition-opacity duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FAF7F2]/95 via-[#FAF7F2]/80 to-[#FAF7F2]/30" />
          </div>

          {/* UPPER HERO CONTENT */}
          <div className="relative z-10 p-6 sm:p-10 lg:px-14 lg:pt-16 lg:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-7 text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide bg-white/85 border border-[#E2DAD0] text-forest-800 shadow-xs backdrop-blur-md">
                <Globe className="w-3.5 h-3.5 text-forest-700" />
                <span>Multi-Currency Expense &amp; GST Reimbursement Platform</span>
              </div>

              <h1 className="font-manrope text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.13] text-forest-950">
                Intelligent spend management for{" "}
                {prefersReducedMotion ? (
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-forest-500 via-emerald-600 to-[#10B981]">
                    Modern Enterprises
                  </span>
                ) : (
                  <motion.span
                    className="inline-flex flex-wrap"
                    variants={letterContainerVariants}
                    initial="hidden"
                    animate="visible"
                    aria-label="Modern Enterprises"
                  >
                    {"Modern Enterprises".split(" ").map((word, wordIndex) => (
                      <span
                        key={wordIndex}
                        aria-hidden="true"
                        className="inline-block whitespace-nowrap mr-[0.28em]"
                      >
                        {Array.from(word).map((char, charIndex) => (
                          <motion.span
                            key={charIndex}
                            variants={letterVariants}
                            className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-forest-500 via-emerald-600 to-[#10B981]"
                          >
                            {char}
                          </motion.span>
                        ))}
                      </span>
                    ))}
                  </motion.span>
                )}
              </h1>

              <p className="text-base sm:text-lg lg:text-xl leading-relaxed max-w-2xl text-forest-900/90 font-medium">
                Eliminate manual expense reporting with{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-forest-500 via-emerald-600 to-[#10B981] font-extrabold">
                  AI-powered OCR automation
                </span>
                . Automate multi-tier approvals across USD, INR, and EUR, enforce role-based governance, and reimburse teams in seconds.
              </p>

              {/* STANDARDIZED PILL CTAS */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-start gap-3.5">
                <Link
                  to="/signup"
                  className="px-8 py-4 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-sm shadow-xl shadow-forest-900/20 active:scale-95 transition-all flex items-center justify-center gap-2.5 group"
                >
                  <span>Get Started Free</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <a
                  href="#hero-showcase"
                  onClick={(e) => scrollToSection("showcase", e)}
                  className="px-7 py-4 rounded-full font-bold text-sm border backdrop-blur-md active:scale-95 transition-all flex items-center justify-center gap-2 bg-white/85 border-[#E2DAD0] text-forest-950 hover:bg-white shadow-xs"
                >
                  <span>Take Product Tour</span>
                  <ChevronRight className="w-4 h-4 text-forest-700" />
                </a>
              </div>

              <p className="text-xs font-medium text-forest-900/70">
                No credit card required · Ready in 2 minutes · 5-tier RBAC included
              </p>
            </div>

            {/* RIGHT COLUMN: UNIFIED FROSTED LIVE CLAIM PIPELINE */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
              <div className="w-full max-w-[400px] p-3.5 rounded-[30px] bg-white/55 backdrop-blur-xl border border-white/85 shadow-2xl shadow-forest-950/10 ring-1 ring-forest-900/5">
                {/* PIPELINE HEADER */}
                <div className="flex items-center justify-between px-2 pb-2.5 text-xs">
                  <span className="font-medium text-forest-900/75 tabular-nums">
                    Claim #FC-2048
                  </span>
                  <span className="font-medium text-forest-900/60 tabular-nums">
                    Travel · Dec 15
                  </span>
                </div>

                {/* STEP 1: RECEIPT SCANNED */}
                <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2]/90 shadow-xs text-forest-950">
                  <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#EFEBE4]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-900">
                      <FileText className="w-4 h-4 text-forest-700" strokeWidth={1.75} aria-hidden="true" />
                      1. Receipt scanned
                    </span>
                    <span className="text-xs font-medium text-forest-900/60 tabular-nums">
                      1.4s · PDF
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-forest-900/65 font-medium">Merchant</span>
                      <span className="font-semibold text-forest-950 text-right">
                        Delta Air Lines · Client Summit
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-forest-900/65 font-medium">Amount &amp; FX</span>
                      <span className="font-semibold text-forest-950 text-right tabular-nums">
                        $1,240.00 (₹1,04,160)
                      </span>
                    </div>
                  </div>
                </div>

                {/* CONNECTOR: STEP 2 APPROVAL ROUTING */}
                <div className="relative flex items-center gap-2.5 py-2.5 pl-4 pr-2">
                  <div className="flex flex-col items-center self-stretch justify-center">
                    <span className="w-px h-2 bg-forest-600/25" />
                    <span className="w-5 h-5 rounded-full bg-white border border-[#E2DAD0] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-3 h-3 text-forest-700" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="w-px h-2 bg-forest-600/25" />
                  </div>
                  <div className="flex-1 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-forest-900/75">2. Auto-routed</span>
                    <span className="font-medium text-forest-900 bg-white/90 border border-[#E2DAD0] px-2.5 py-0.5 rounded-md text-[11px]">
                      Manager → Director → Finance
                    </span>
                  </div>
                </div>

                {/* STEP 3: VERIFIED & PAID */}
                <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2]/90 shadow-sm flex items-center gap-3.5 text-forest-950">
                  <img
                    src="/assets/landing/hero-claim-paid.png"
                    alt="Claim Paid Receipt"
                    className="w-11 h-11 object-contain drop-shadow-sm shrink-0"
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <span className="font-manrope font-semibold text-sm tracking-tight text-forest-950 block">
                      3. Claim verified &amp; paid
                    </span>
                    <div className="text-xs font-medium flex items-center gap-1.5 mt-0.5">
                      <span className="font-semibold text-forest-700 tabular-nums">$1,240.00</span>
                      <span className="text-surface-400">·</span>
                      <span className="text-forest-900/70 truncate">Audit log recorded</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DOCKED BOTTOM METRICS STRIP INSIDE HERO FRAME */}
          <div className="relative z-10 border-t border-[#E5DDD2]/85 bg-white/65 backdrop-blur-xl px-6 sm:px-10 lg:px-14 py-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 lg:gap-x-0 lg:divide-x lg:divide-[#E5DDD2]/85">
              {HERO_METRICS.map((metric, index) => {
                const Icon = METRIC_ICONS[index] || CheckCircle2;
                return (
                  <div
                    key={metric.label}
                    className={`flex items-center gap-3 ${
                      index > 0 ? "lg:pl-7" : ""
                    } ${index < HERO_METRICS.length - 1 ? "lg:pr-6" : ""}`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-forest-600/10 border border-forest-600/15 flex items-center justify-center shrink-0 text-forest-700">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-manrope text-lg sm:text-xl font-extrabold tracking-tight text-forest-950 leading-tight">
                        {metric.value}
                      </div>
                      <div className="text-[11px] sm:text-xs font-semibold text-forest-900/70 truncate">
                        {metric.label}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
