"use client";

import React from "react";

interface RibbonBanner3DProps {
  label: string;
  tone?: "accent" | "emerald" | "violet";
  className?: string;
}

const TONE_BG: Record<NonNullable<RibbonBanner3DProps["tone"]>, string> = {
  accent: "var(--accent)",
  emerald: "#10b981",
  violet: "#7c3aed",
};

/**
 * 3D Folded Depth Corner Ribbon with real underneath fold shadow wedge.
 * Sits cleanly on the top-left edge of bounty or featured opportunity cards.
 */
export function RibbonBanner3D({
  label,
  tone = "accent",
  className = "",
}: RibbonBanner3DProps) {
  return (
    <div
      className={`pointer-events-none absolute -left-[6px] top-3 z-20 flex flex-col items-start ${className}`}
      aria-hidden="true"
    >
      <span
        className="rounded-r-full rounded-tl-sm px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white shadow-md"
        style={{ backgroundColor: TONE_BG[tone] }}
      >
        {label}
      </span>
      <span className="ribbon-fold-left" />
    </div>
  );
}
