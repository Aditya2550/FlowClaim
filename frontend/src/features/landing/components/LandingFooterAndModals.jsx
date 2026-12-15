import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, ChevronRight, Lock, ShieldCheck, X } from "lucide-react";
import ClosingCtaShader from "../../../components/ui/ClosingCtaShader";
import { LEGAL_DOCS } from "../data/landingData";

function LinkedinIcon({ className = "w-4 h-4" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function GithubIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export default function LandingFooterAndModals({
  ctaShaderVariant,
  scrollToSection,
  activeModalImage,
  setActiveModalImage,
  activeLegalDoc,
  setActiveLegalDoc,
}) {
  const isAnyModalOpen = Boolean(activeModalImage || activeLegalDoc);

  // Escape key handler + body scroll lock for Lightbox and Legal modals
  useEffect(() => {
    if (!isAnyModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setActiveModalImage(null);
        setActiveLegalDoc(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAnyModalOpen, setActiveModalImage, setActiveLegalDoc]);

  const legalContent = activeLegalDoc ? LEGAL_DOCS[activeLegalDoc] : null;

  return (
    <>
      {/* CLOSING CTA SECTION */}
      <section
        id="closing-cta"
        className="py-20 sm:py-24 relative overflow-hidden border-t transition-colors bg-[#FAF7F2] border-[#E5DDD2] text-forest-950"
      >
        <ClosingCtaShader variant={ctaShaderVariant} />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          <div className="space-y-4 max-w-3xl mx-auto">
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider inline-block border shadow-xs bg-forest-600/10 text-forest-700 border-forest-600/20">
              Get Started Free
            </span>
            <h2 className="font-manrope text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1] text-forest-950">
              Ready to eliminate expense friction?
            </h2>
            <p className="text-base sm:text-lg max-w-2xl mx-auto font-inter leading-relaxed text-forest-900/85 font-medium">
              Empower your organization with AI receipt OCR, 5-level RBAC governance, threshold approval routing, and audit-ready CSV exports.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-sm shadow-xl shadow-forest-950/20 border border-forest-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-full font-bold text-sm border transition-all flex items-center justify-center gap-2 border-forest-900/20 text-forest-900 hover:bg-forest-900/5"
            >
              Log In to Workspace
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ACCESSIBLE LIGHTBOX MODAL */}
      {activeModalImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Expanded product screenshot"
          onClick={() => setActiveModalImage(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md p-4 flex items-center justify-center animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-6xl max-h-[90vh] overflow-auto rounded-2xl border border-white/20 bg-black/40"
          >
            <img
              src={activeModalImage}
              alt="Expanded Screenshot View"
              className="w-full h-auto object-contain rounded-2xl"
            />
            <button
              type="button"
              onClick={() => setActiveModalImage(null)}
              aria-label="Close screenshot preview"
              className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-black/85 text-white text-xs font-semibold tracking-wide hover:bg-black border border-white/20 inline-flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="w-3.5 h-3.5" />
              Close [ESC]
            </button>
          </div>
        </div>
      )}

      {/* LEGAL & SECURITY INFO MODAL */}
      {legalContent && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          onClick={() => setActiveLegalDoc(null)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl border border-[#E2DAD0] bg-white p-6 sm:p-8 shadow-2xl text-forest-950"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#EFEBE4]">
              <div>
                <h3 id="legal-modal-title" className="font-manrope text-2xl font-extrabold">
                  {legalContent.title}
                </h3>
                <p className="text-xs font-medium text-forest-900/65 mt-1">
                  {legalContent.updated}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                aria-label="Close dialog"
                className="p-2 rounded-full text-forest-900 hover:bg-forest-600/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5 py-5">
              {legalContent.sections.map((section) => (
                <div key={section.heading} className="space-y-1.5">
                  <h4 className="font-manrope text-sm font-extrabold text-forest-950">
                    {section.heading}
                  </h4>
                  <p className="text-sm leading-relaxed text-forest-900/80">
                    {section.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#EFEBE4] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveLegalDoc(null)}
                className="px-6 py-2.5 rounded-full bg-forest-700 hover:bg-forest-800 text-white text-xs font-extrabold transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTION MULTI-COLUMN FOOTER */}
      <footer className="pt-20 pb-12 border-t transition-colors bg-white border-[#E2DAD0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-[#EFEBE4]">
            {/* COL 1: BRAND */}
            <div className="col-span-2 md:col-span-4 lg:col-span-4 space-y-5">
              <Link to="/" className="inline-flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-forest-700 text-white flex items-center justify-center font-bold text-xs shadow-xs border border-forest-500/30">
                  <img
                    src="/favicon-32x32.png"
                    alt="FlowClaim"
                    className="w-5 h-5 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                      if (e.currentTarget.nextSibling) {
                        e.currentTarget.nextSibling.style.display = "block";
                      }
                    }}
                  />
                  <Check className="w-4 h-4 text-white stroke-[3] hidden" />
                </div>
                <span className="font-manrope text-xl font-extrabold tracking-tight text-forest-950">
                  FlowClaim
                </span>
              </Link>

              <p className="text-sm leading-relaxed max-w-sm text-forest-900/75 font-medium">
                Enterprise expense reimbursement platform engineered with AI receipt intelligence, 5-tier access controls, and real-time approval tracking.
              </p>

              {/* ACCESSIBLE SOCIAL LINKS */}
              <div className="flex items-center gap-3 pt-1">
                <a
                  href="https://www.linkedin.com/in/aditya-valsangkar/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlowClaim on LinkedIn"
                  className="w-9 h-9 rounded-full bg-forest-50 border border-[#E2DAD0] flex items-center justify-center text-forest-700 hover:bg-forest-100 hover:text-forest-950 transition-colors"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://github.com/Aditya2550"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="FlowClaim on GitHub"
                  className="w-9 h-9 rounded-full bg-forest-50 border border-[#E2DAD0] flex items-center justify-center text-forest-700 hover:bg-forest-100 hover:text-forest-950 transition-colors"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* COL 2: PRODUCT */}
            <div className="col-span-1 lg:col-span-2 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-950">
                Product
              </h4>
              <ul className="space-y-3 text-sm font-medium text-forest-900/75">
                <li>
                  <a
                    href="#hero-showcase"
                    onClick={(e) => scrollToSection("showcase", e)}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Showcase
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    onClick={(e) => scrollToSection("features", e)}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    onClick={(e) => scrollToSection("how-it-works", e)}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Workflow
                  </a>
                </li>
                {/* Re-enable when pricing launches
                <li>
                  <a
                    href="#pricing"
                    onClick={(e) => scrollToSection("pricing", e)}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Pricing
                  </a>
                </li>
                */}
                <li>
                  <a
                    href="#faq"
                    onClick={(e) => scrollToSection("faq", e)}
                    className="hover:text-forest-700 transition-colors"
                  >
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* COL 3: ROLE PORTALS */}
            <div className="col-span-1 lg:col-span-3 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-950">
                Portals
              </h4>
              <ul className="space-y-3 text-sm font-medium text-forest-900/75">
                <li>
                  <Link to="/login" className="hover:text-forest-700 transition-colors">
                    Employee Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-forest-700 transition-colors">
                    Manager Approval Queue
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-forest-700 transition-colors">
                    Director Clearance
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-forest-700 transition-colors">
                    Finance Audit &amp; Payout
                  </Link>
                </li>
                <li>
                  <Link to="/login" className="hover:text-forest-700 transition-colors">
                    Admin Governance
                  </Link>
                </li>
              </ul>
            </div>

            {/* COL 4: RESOURCES & LEGAL */}
            <div className="col-span-2 md:col-span-2 lg:col-span-3 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-forest-950">
                Support &amp; Legal
              </h4>
              <ul className="space-y-3 text-sm font-medium text-forest-900/75">
                <li>
                  <a
                    href="mailto:support@flowclaim.app"
                    className="hover:text-forest-700 transition-colors"
                  >
                    Contact Support
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:sales@flowclaim.app?subject=FlowClaim%20Demo%20Request"
                    className="hover:text-forest-700 transition-colors"
                  >
                    Book a Demo
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc("security")}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Security Architecture
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc("terms")}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Terms of Service
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveLegalDoc("privacy")}
                    className="hover:text-forest-700 transition-colors"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* BOTTOM COPYRIGHT BAR */}
          <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-center md:text-left">
            <div className="text-forest-900/70">
              © {new Date().getFullYear()}{" "}
              <strong className="text-forest-950 font-bold">FlowClaim, Inc.</strong>{" "}
              All rights reserved.
            </div>

            <div className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-2 text-forest-900/70">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-forest-700" /> 5-Tier RBAC Governance
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-forest-700" /> TLS Encrypted in Transit
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

