"use client";

import React, { useEffect, useState } from "react";

const SECTIONS = [
  { id: "pf-overview", label: "Overview" },
  { id: "pf-heatmap", label: "Activity" },
  { id: "pf-proof", label: "Proof" },
  { id: "pf-skills", label: "Skills" },
];

/** #4 Live scroll-linked reading & section jump rail for Proof Portfolios. */
export function PortfolioScrollRail() {
  const [active, setActive] = useState(SECTIONS[0].id);

  useEffect(() => {
    const onScroll = () => {
      for (const s of [...SECTIONS].reverse()) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= 160) {
          setActive(s.id);
          return;
        }
      }
      setActive(SECTIONS[0].id);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className="sticky top-14 z-30 -mx-1 mb-5 flex items-center gap-1 overflow-x-auto rounded-full border p-1 backdrop-blur-md no-print"
      style={{ backgroundColor: "var(--bg-header)", borderColor: "var(--border-subtle)" }}
    >
      {SECTIONS.map((s) => {
        const isActive = active === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              const el = document.getElementById(s.id);
              if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="shrink-0 rounded-full px-3.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: isActive ? "var(--card-hover-glow)" : "transparent",
              color: isActive ? "var(--text-primary)" : "var(--text-muted)",
              border: isActive ? "1px solid var(--card-hover-border)" : "1px solid transparent",
            }}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
