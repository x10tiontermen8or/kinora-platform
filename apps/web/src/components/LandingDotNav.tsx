"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const SECTIONS = [
  { id: "hero", label: "Overview" },
  { id: "story", label: "Ecosystem" },
  { id: "interactive", label: "Try It" },
  { id: "faq", label: "FAQ" },
];

/**
 * Minimal right-edge section jump indicator for the landing page.
 */
export function LandingDotNav() {
  const [active, setActive] = useState("hero");
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const onScroll = () => {
      const mid = window.scrollY + window.innerHeight * 0.35;
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i].id);
        if (el && el.offsetTop <= mid) {
          setActive(SECTIONS[i].id);
          break;
        }
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jump = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!mounted) return null;

  return createPortal(
    <nav
      aria-label="Section navigation"
      className="fixed right-4 top-1/2 z-[70] hidden -translate-y-1/2 xl:flex flex-col items-end gap-2.5"
    >
      {SECTIONS.map((s) => {
        const isCurrent = active === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => jump(s.id)}
            title={s.label}
            aria-label={`Jump to ${s.label}`}
            className="group flex items-center gap-2 cursor-pointer py-0.5"
          >
            <span
              className="text-[10px] font-medium opacity-0 transition-opacity group-hover:opacity-100"
              style={{ color: isCurrent ? "var(--accent-text)" : "var(--text-muted)" }}
            >
              {s.label}
            </span>
            <span
              className="rounded-full transition-all"
              style={{
                width: isCurrent ? "8px" : "6px",
                height: isCurrent ? "8px" : "6px",
                backgroundColor: isCurrent ? "var(--accent)" : "var(--border-default)",
              }}
            />
          </button>
        );
      })}
    </nav>,
    document.body,
  );
}
