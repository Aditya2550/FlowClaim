import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Menu, X } from "lucide-react";
import { NAV_LINKS } from "../data/landingData";

const navContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.08,
    },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, y: -8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

export default function LandingNavbar({
  activeNavSection,
  hoveredNav,
  setHoveredNav,
  mobileMenuOpen,
  setMobileMenuOpen,
  scrollToSection,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <header className="sticky top-4 z-50 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="h-16 px-5 sm:px-6 rounded-full flex items-center justify-between transition-all duration-300 bg-white/90 text-forest-950 border border-[#E5DDD2]/90 shadow-xl shadow-forest-950/5 backdrop-blur-xl">
        {/* BRAND */}
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <div className="w-8 h-8 rounded-lg bg-forest-700 text-white flex items-center justify-center shadow-sm border border-forest-500/30 group-hover:scale-105 transition-transform">
            <img
              src="/favicon-32x32.png"
              alt="FlowClaim Logo"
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
          <span className="font-manrope font-extrabold text-lg tracking-tight text-forest-950">
            FlowClaim
          </span>
        </Link>

        {/* DESKTOP NAV LINKS */}
        <motion.nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center space-x-1 text-xs font-semibold tracking-wide"
          variants={prefersReducedMotion ? undefined : navContainerVariants}
          initial={prefersReducedMotion ? false : "hidden"}
          animate="visible"
          onMouseLeave={() => setHoveredNav(null)}
        >
          {NAV_LINKS.map((item) => {
            const isActive = activeNavSection === item.id;
            const isHovered = hoveredNav === item.id;

            return (
              <motion.a
                key={item.id}
                href={item.href}
                variants={prefersReducedMotion ? undefined : navItemVariants}
                onMouseEnter={() => setHoveredNav(item.id)}
                onClick={(e) => scrollToSection(item.id, e)}
                aria-current={isActive ? "true" : undefined}
                className={`relative px-3.5 py-1.5 rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                  isActive
                    ? "text-forest-950 font-extrabold"
                    : "text-forest-900/80 hover:text-forest-950 font-semibold"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="navActivePill"
                    className="absolute inset-0 rounded-full pointer-events-none bg-forest-600/15 border-2 border-forest-600 shadow-xs"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 450, damping: 32 }
                    }
                  />
                )}

                {isHovered && !isActive && (
                  <motion.div
                    layoutId="navHoverPill"
                    className="absolute inset-0 rounded-full pointer-events-none bg-forest-600/10 border border-forest-600/20"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.01 }
                        : { type: "spring", stiffness: 450, damping: 32 }
                    }
                  />
                )}

                <span className="relative z-10">{item.label}</span>
              </motion.a>
            );
          })}
        </motion.nav>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center space-x-2 shrink-0">
          <Link
            to="/login"
            className="hidden sm:inline-flex px-4 py-1.5 rounded-full text-xs font-bold transition-all text-forest-900 hover:text-black hover:bg-forest-900/10"
          >
            Log In
          </Link>

          <Link
            to="/signup"
            className="px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-xs shadow-md shadow-forest-950/20 border border-forest-500/30 inline-flex items-center gap-1 sm:gap-1.5 active:scale-95 transition-all"
          >
            Sign Up
            <ArrowRight className="w-3.5 h-3.5 hidden sm:inline-block" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full transition-colors text-forest-900 hover:bg-forest-600/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="landing-mobile-menu"
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="md:hidden mt-3 p-5 rounded-3xl border shadow-2xl backdrop-blur-2xl bg-white/95 border-[#E5DDD2] text-forest-950"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-2 font-manrope font-semibold text-sm">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    setMobileMenuOpen(false);
                    scrollToSection(item.id, e);
                  }}
                  className={`px-4 py-2.5 rounded-2xl transition-colors ${
                    activeNavSection === item.id
                      ? "bg-forest-600/15 text-forest-950 font-bold"
                      : "hover:bg-forest-600/10 text-forest-900"
                  }`}
                >
                  {item.label}
                </a>
              ))}

              <div className="pt-3 mt-1 border-t border-forest-900/10 flex flex-col gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-full font-bold text-xs border border-forest-600/30 text-forest-900 hover:bg-forest-600/10"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-2.5 text-center rounded-full bg-forest-700 hover:bg-forest-800 text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5"
                >
                  Get Started Free
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

