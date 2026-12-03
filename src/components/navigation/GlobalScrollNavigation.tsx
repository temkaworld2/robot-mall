"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type ScrollSection = {
  id: string;
  element: HTMLElement;
  contrast: "light" | "dark";
};

function RobotHeadIcon() {
  return (
    <svg className="global-scroll-robot" viewBox="0 0 48 48" focusable="false" aria-hidden="true">
      <rect className="global-scroll-robot-case" x="6" y="9" width="36" height="31" rx="11" />
      <rect className="global-scroll-robot-face" x="10" y="14" width="28" height="20" rx="7" />
      <path className="global-scroll-robot-eye global-scroll-robot-eye-closed" d="M16 24h6m4 0h6" />
      <path className="global-scroll-robot-eye global-scroll-robot-eye-open" d="M19 21v6m10-6v6" />
      <path className="global-scroll-robot-sensor" d="M24 9V5" />
      <circle className="global-scroll-robot-sensor-dot" cx="24" cy="4" r="2" />
    </svg>
  );
}

export default function GlobalScrollNavigation() {
  const pathname = usePathname();
  const [sections, setSections] = useState<ScrollSection[]>([]);
  const [activeId, setActiveId] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const activeIdRef = useRef("");
  const hideTimerRef = useRef<number | null>(null);
  const hoveredRef = useRef(false);
  const focusWithinRef = useRef(false);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    if (hoveredRef.current || focusWithinRef.current) return;
    hideTimerRef.current = window.setTimeout(() => {
      setIsVisible(false);
      hideTimerRef.current = null;
    }, 4000);
  }, [clearHideTimer]);

  useEffect(() => {
    const revealOnScroll = () => {
      setIsVisible(true);
      scheduleHide();
    };

    window.addEventListener("scroll", revealOnScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", revealOnScroll);
      clearHideTimer();
    };
  }, [clearHideTimer, scheduleHide]);

  useEffect(() => {
    let frame = 0;
    let resizeObserver: ResizeObserver | null = null;
    let currentSections: ScrollSection[] = [];

    const updateActiveSection = () => {
      frame = 0;
      if (!currentSections.length) return;

      const scrollY = window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;
      const viewportBottom = scrollY + window.innerHeight;
      let nextIndex = 0;

      if (scrollY <= 2) {
        nextIndex = 0;
      } else if (viewportBottom >= documentHeight - 2) {
        nextIndex = currentSections.length - 1;
      } else {
        const referenceY = scrollY + window.innerHeight * 0.42;

        currentSections.forEach(({ element }, index) => {
          const sectionTop = element.getBoundingClientRect().top + scrollY;
          if (sectionTop <= referenceY) nextIndex = index;
        });
      }

      const nextId = currentSections[nextIndex].id;
      if (activeIdRef.current !== nextId) {
        activeIdRef.current = nextId;
        setActiveId(nextId);
      }
    };

    const scheduleUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateActiveSection);
    };

    const handleScroll = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      updateActiveSection();
    };

    const discoverSections = () => {
      frame = 0;
      currentSections = Array.from(document.querySelectorAll<HTMLElement>("main [data-scroll-section]"))
        .filter((element) => Boolean(element.id))
        .map((element) => ({
          id: element.id,
          element,
          contrast: element.dataset.scrollTheme === "dark" ? "dark" : "light",
        }));

      activeIdRef.current = "";
      setSections(currentSections);
      setActiveId("");
      resizeObserver?.disconnect();
      resizeObserver = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(scheduleUpdate);
      currentSections.forEach(({ element }) => resizeObserver?.observe(element));
      scheduleUpdate();
    };

    frame = window.requestAnimationFrame(discoverSections);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("pageshow", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("pageshow", scheduleUpdate);
      resizeObserver?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  function scrollToSection(section: ScrollSection) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.element.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  }

  if (sections.length < 2) return null;

  const activeSection = sections.find((section) => section.id === activeId) ?? sections[0];

  return (
    <nav
      className="global-scroll-navigation"
      data-contrast={activeSection.contrast}
      data-visible={isVisible ? "true" : "false"}
      aria-label="Section navigation"
      onMouseEnter={() => {
        hoveredRef.current = true;
        clearHideTimer();
        setIsVisible(true);
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
        scheduleHide();
      }}
      onFocusCapture={() => {
        focusWithinRef.current = true;
        clearHideTimer();
        setIsVisible(true);
      }}
      onBlurCapture={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
        focusWithinRef.current = false;
        scheduleHide();
      }}
    >
      {sections.map((section, index) => {
        const isActive = activeSection.id === section.id;
        const number = String(index + 1).padStart(2, "0");

        return (
          <button
            key={section.id}
            type="button"
            className="global-scroll-navigation-button"
            data-active={isActive ? "true" : undefined}
            aria-label={`Section ${number}`}
            aria-current={isActive ? "step" : undefined}
            onClick={() => scrollToSection(section)}
          >
            <span className="global-scroll-navigation-number">{number}</span>
            <span className="global-scroll-navigation-icon"><RobotHeadIcon /></span>
          </button>
        );
      })}
    </nav>
  );
}
