import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Maximize2,
  Monitor,
  ScanLine,
} from "lucide-react";
import ScrollExpand from "../../../components/ui/ScrollExpand";

export default function ProductShowcaseSection({
  heroViewMode,
  setHeroViewMode,
  setActiveModalImage,
}) {
  return (
    <>
      {/* SCROLL-EXPAND INTERACTIVE OCR WORKFLOW */}
      <section
        id="scroll-expand-section"
        className="relative w-full border-t transition-colors bg-[#F7F4EF] border-[#E2DAD0]"
      >
        <ScrollExpand
          src="/assets/landing/ocr-workflow-demo.mp4"
          mediaType="video"
          poster="/assets/screenshots/ocr-scan-detail.png"
          alt="FlowClaim AI Receipt OCR Scanning and Reimbursement Workflow"
          title="See OCR Workflow in Action"
          scrollHint="Scroll to watch workflow"
          startWidth={50}
          startHeight={64}
          startRadius={24}
          endRadius={0}
          mediaZoom={1.0}
          scrollDistance={1.15}
          holdDistance={0.18}
          smoothing={0.1}
          overlayScrim={0.35}
          useWindowScroll={true}
          enabled={true}
        >
          <div className="space-y-5 max-w-2xl mx-auto text-center px-6 sm:px-8 py-8 sm:py-10 rounded-3xl backdrop-blur-xl border shadow-2xl transition-colors bg-white/95 border-[#E2DAD0] text-forest-950 shadow-forest-900/15">
            <div className="space-y-3">
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 shadow-sm border bg-forest-600/10 text-forest-700 border-forest-600/20">
                <ScanLine className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" /> Receipt OCR workflow
              </span>
              <h2 className="font-manrope text-3xl sm:text-5xl font-extrabold tracking-tight text-forest-950">
                From receipt to reimbursed in seconds
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-forest-900/80 font-medium max-w-lg mx-auto">
                Automated receipt scanning, intelligent multi-tier approval routing, and audit-ready financial reporting powered by AI.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-7 pt-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" /> Smart Auto-Categorization
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" /> Threshold Policy Checks
              </div>
              <div className="flex items-center gap-2 text-sm font-semibold text-forest-900">
                <CheckCircle2 className="w-4 h-4 text-forest-700 shrink-0" /> Audit-Ready CSV Export
              </div>
            </div>

            <div className="pt-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-forest-700 text-white font-extrabold text-sm hover:bg-forest-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-95"
              >
                Start Scanning Free <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </ScrollExpand>
      </section>

      {/* PRODUCT SHOWCASE SECTION */}
      <section
        id="hero-showcase"
        className="py-16 sm:py-20 border-t bg-[#F7F4EF] border-[#E2DAD0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full bg-forest-600/10 text-forest-700 border border-forest-600/20 inline-flex items-center gap-2 mb-4 shadow-sm">
              <Monitor className="w-3.5 h-3.5" /> Platform Experience
            </span>
            <h2 className="font-manrope text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-forest-950">
              An interface designed for speed and control
            </h2>
            <p className="mt-4 text-base sm:text-lg text-forest-900/80 font-medium max-w-2xl mx-auto">
              Experience our lightning-fast dashboard and layered automation workflows, built to give finance teams complete oversight.
            </p>
          </div>

          {/* ACCESSIBLE VIEW MODE TOGGLE */}
          <div className="flex justify-center mb-10">
            <div
              role="tablist"
              aria-label="Product showcase view mode"
              className="p-1.5 rounded-full border inline-flex items-center gap-1.5 shadow-sm bg-white border-[#E2DAD0]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={heroViewMode === "stacked"}
                onClick={() => setHeroViewMode("stacked")}
                className={`px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                  heroViewMode === "stacked"
                    ? "bg-forest-950 text-white shadow-md"
                    : "text-forest-900 hover:text-black font-semibold hover:bg-forest-50"
                }`}
              >
                <Layers className="w-4 h-4" />
                Automation Engine
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={heroViewMode === "laptop"}
                onClick={() => setHeroViewMode("laptop")}
                className={`px-5 sm:px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                  heroViewMode === "laptop"
                    ? "bg-forest-950 text-white shadow-md"
                    : "text-forest-900 hover:text-black font-semibold hover:bg-forest-50"
                }`}
              >
                <Monitor className="w-4 h-4" />
                Live Dashboard
              </button>
            </div>
          </div>

          {/* SHOWCASE DISPLAY CONTAINER */}
          <div className="max-w-5xl mx-auto p-5 sm:p-10 rounded-3xl border shadow-xl bg-white border-[#E2DAD0]">
            {heroViewMode === "stacked" ? (
              /* Stack vertically on mobile to prevent clipping; layered overlap on md+ */
              <div className="flex flex-col gap-6 md:block md:relative md:min-h-[460px] md:p-4">
                {/* LAYER 01: OCR RECEIPT SCANNER */}
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalImage("/assets/screenshots/ocr-receipt-scanner.png")
                  }
                  className="w-full text-left md:absolute md:left-10 md:top-4 md:w-[430px] rounded-2xl p-2.5 border cursor-pointer transition-all duration-500 md:transform md:-rotate-2 md:hover:rotate-0 md:hover:z-30 md:hover:scale-105 shadow-xl bg-white border-[#E2DAD0] shadow-forest-900/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                  style={{ zIndex: 10 }}
                >
                  <div className="p-2 border-b border-[#EFEBE4] flex justify-between items-center text-xs font-semibold tracking-wide">
                    <span className="font-bold text-forest-700">
                      LAYER 01: AI Vision Receipt OCR
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E8F4EC] text-[#0F5A33] font-bold">
                      Scanning
                    </span>
                  </div>
                  <img
                    src="/assets/screenshots/ocr-receipt-scanner.png"
                    alt="OCR Receipt Scanner"
                    loading="lazy"
                    className="w-full h-auto rounded-xl object-cover mt-1"
                  />
                </button>

                {/* LAYER 02: MANAGER APPROVAL QUEUE */}
                <button
                  type="button"
                  onClick={() =>
                    setActiveModalImage("/assets/screenshots/manager-approval-queue.png")
                  }
                  className="w-full text-left md:absolute md:right-10 md:top-20 md:w-[460px] rounded-2xl p-2.5 border cursor-pointer transition-all duration-500 md:transform md:rotate-2 md:hover:rotate-0 md:hover:z-30 md:hover:scale-105 shadow-2xl bg-white border-[#E2DAD0] shadow-forest-900/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                  style={{ zIndex: 20 }}
                >
                  <div className="p-2 border-b border-[#EFEBE4] flex justify-between items-center text-xs font-semibold tracking-wide">
                    <span className="font-bold text-forest-700">
                      LAYER 02: Expense Verification UI
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-forest-700 text-white font-bold">
                      Live
                    </span>
                  </div>
                  <img
                    src="/assets/screenshots/manager-approval-queue.png"
                    alt="Manager Approval Queue"
                    loading="lazy"
                    className="w-full h-auto rounded-xl object-cover mt-1"
                  />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="relative group cursor-pointer mx-auto max-w-4xl block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 rounded-[24px]"
                onClick={() =>
                  setActiveModalImage("/assets/screenshots/hero-laptop-frame.png")
                }
              >
                <div className="absolute -inset-4 bg-gradient-to-r from-forest-400/20 via-emerald-400/10 to-forest-400/20 rounded-[40px] blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

                <div className="relative mx-auto overflow-hidden rounded-2xl sm:rounded-[24px] shadow-2xl transition-all duration-500 group-hover:-translate-y-1.5 ring-1 ring-black/5 bg-white">
                  <div className="absolute inset-0 bg-gradient-to-b from-white/40 to-transparent pointer-events-none rounded-2xl z-10" />
                  <img
                    src="/assets/screenshots/hero-laptop-frame.png"
                    alt="FlowClaim Product Showcase on Laptop"
                    loading="lazy"
                    className="w-full h-auto object-cover relative z-0"
                    onError={(e) => {
                      e.currentTarget.src = "/assets/screenshots/hero-laptop-dashboard.png";
                    }}
                  />
                  <div className="absolute inset-0 bg-forest-950/30 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 flex items-center justify-center">
                    <span className="bg-white text-forest-950 font-extrabold px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 text-sm">
                      <Maximize2 className="w-4 h-4" /> View Full Interface
                    </span>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

