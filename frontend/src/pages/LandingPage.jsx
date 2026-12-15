import React, { useState, useEffect, useRef } from "react";
import LandingNavbar from "../features/landing/components/LandingNavbar";
import HeroSection from "../features/landing/components/HeroSection";
import ProductShowcaseSection from "../features/landing/components/ProductShowcaseSection";
import FeaturesAndRolesSection from "../features/landing/components/FeaturesAndRolesSection";
import WorkflowPricingFaqSection from "../features/landing/components/WorkflowPricingFaqSection";
import LandingFooterAndModals from "../features/landing/components/LandingFooterAndModals";

const SECTION_TARGETS = [
  { id: "showcase", elementId: "hero-showcase" },
  { id: "features", elementId: "features" },
  { id: "roles", elementId: "roles" },
  { id: "how-it-works", elementId: "how-it-works" },
  // { id: "pricing", elementId: "pricing" }, // Re-enable when pricing launches
  { id: "faq", elementId: "faq" },
];

export default function LandingPage() {
  const [activeNavSection, setActiveNavSection] = useState(null);
  const [hoveredNav, setHoveredNav] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isManualScrollingRef = useRef(false);

  const [activeRoleTab, setActiveRoleTab] = useState("analytics");
  const [heroViewMode, setHeroViewMode] = useState("laptop");
  const [activeModalImage, setActiveModalImage] = useState(null);
  const [activeLegalDoc, setActiveLegalDoc] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const scrollToSection = (sectionId, e) => {
    if (e) e.preventDefault();
    setHoveredNav(null);
    setActiveNavSection(sectionId);
    isManualScrollingRef.current = true;

    const targetEntry = SECTION_TARGETS.find((s) => s.id === sectionId);
    const targetElemId = targetEntry ? targetEntry.elementId : sectionId;
    const element = document.getElementById(targetElemId);
    if (element) {
      const targetTop = element.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    }

    setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 850);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (isManualScrollingRef.current) return;

      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const heroShowcaseElem = document.getElementById("hero-showcase");

      if (heroShowcaseElem && scrollY < heroShowcaseElem.offsetTop - 160) {
        setActiveNavSection(null);
        return;
      }

      if (scrollY + windowHeight >= documentHeight - 80) {
        setActiveNavSection("faq");
        return;
      }

      let currentActive = null;
      for (let i = SECTION_TARGETS.length - 1; i >= 0; i--) {
        const item = SECTION_TARGETS[i];
        const elem = document.getElementById(item.elementId);
        if (elem && scrollY >= elem.offsetTop - 160) {
          currentActive = item.id;
          break;
        }
      }
      setActiveNavSection(currentActive);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen font-inter transition-colors duration-300 bg-[#F7F4EF] text-forest-950 selection:bg-forest-600 selection:text-white">
      <LandingNavbar
        activeNavSection={activeNavSection}
        hoveredNav={hoveredNav}
        setHoveredNav={setHoveredNav}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        scrollToSection={scrollToSection}
      />

      <main>
        <HeroSection scrollToSection={scrollToSection} />

        <ProductShowcaseSection
          heroViewMode={heroViewMode}
          setHeroViewMode={setHeroViewMode}
          setActiveModalImage={setActiveModalImage}
        />

        <FeaturesAndRolesSection
          activeRoleTab={activeRoleTab}
          setActiveRoleTab={setActiveRoleTab}
          setActiveModalImage={setActiveModalImage}
        />

        <WorkflowPricingFaqSection
          openFaqIndex={openFaqIndex}
          setOpenFaqIndex={setOpenFaqIndex}
        />
      </main>

      <LandingFooterAndModals
        ctaShaderVariant="spotlight"
        scrollToSection={scrollToSection}
        activeModalImage={activeModalImage}
        setActiveModalImage={setActiveModalImage}
        activeLegalDoc={activeLegalDoc}
        setActiveLegalDoc={setActiveLegalDoc}
      />
    </div>
  );
}
