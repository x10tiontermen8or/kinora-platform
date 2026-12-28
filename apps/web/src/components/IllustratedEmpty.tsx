"use client";

import React from "react";

type ArtVariant = "network" | "kanban" | "escrow" | "inbox";

/**
 * #15 Adaptive Empty States with bespoke geometric SVG illustrations
 * that inherit Dark (orange) and Light (purple) theme variables automatically.
 */
export function IllustratedEmpty({
  variant = "network",
  title,
  description,
  action,
}: {
  variant?: ArtVariant;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
      <svg
        width="88"
        height="72"
        viewBox="0 0 88 72"
        fill="none"
        aria-hidden="true"
        className="mb-4"
      >
        <circle cx="44" cy="36" r="30" fill="var(--card-hover-glow)" />
        {variant === "network" && (
          <>
            <line x1="22" y1="46" x2="44" y2="20" stroke="var(--card-hover-border)" strokeWidth="2" />
            <line x1="44" y1="20" x2="66" y2="46" stroke="var(--card-hover-border)" strokeWidth="2" />
            <line x1="22" y1="46" x2="66" y2="46" stroke="var(--card-hover-border)" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="44" cy="20" r="6" fill="var(--accent)" />
            <circle cx="22" cy="46" r="5" fill="var(--bg-surface)" stroke="var(--border-default)" strokeWidth="2" />
            <circle cx="66" cy="46" r="5" fill="var(--bg-surface)" stroke="var(--border-default)" strokeWidth="2" />
          </>
        )}
        {variant === "kanban" && (
          <>
            <rect x="14" y="16" width="16" height="40" rx="4" fill="var(--bg-surface)" stroke="var(--border-default)" strokeWidth="1.5" />
            <rect x="36" y="16" width="16" height="28" rx="4" fill="var(--bg-surface)" stroke="var(--card-hover-border)" strokeWidth="1.5" />
            <rect x="58" y="16" width="16" height="34" rx="4" fill="var(--bg-surface)" stroke="var(--border-default)" strokeWidth="1.5" />
            <rect x="17" y="21" width="10" height="6" rx="2" fill="var(--accent)" />
            <rect x="39" y="21" width="10" height="6" rx="2" fill="var(--card-hover-border)" />
          </>
        )}
        {variant === "escrow" && (
          <>
            <path d="M44 12 L64 20 V38 C64 50 54 57 44 61 C34 57 24 50 24 38 V20 Z" fill="var(--bg-surface)" stroke="var(--card-hover-border)" strokeWidth="2" />
            <path d="M36 37 L42 43 L53 31" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {variant === "inbox" && (
          <>
            <rect x="16" y="20" width="56" height="34" rx="6" fill="var(--bg-surface)" stroke="var(--card-hover-border)" strokeWidth="2" />
            <path d="M18 24 L44 41 L70 24" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
      </svg>
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
