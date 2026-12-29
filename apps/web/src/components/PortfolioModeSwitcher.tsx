"use client";

import React from "react";
import { Eye, Printer, Share2 } from "lucide-react";

export type PortfolioViewMode = "visitor" | "print" | "social";

/** #15 Live Preview Mode Switcher for Public Proof Portfolios. */
export function PortfolioModeSwitcher({
  mode,
  onChange,
}: {
  mode: PortfolioViewMode;
  onChange: (m: PortfolioViewMode) => void;
}) {
  const options: Array<{ id: PortfolioViewMode; label: string; icon: React.ElementType }> = [
    { id: "visitor", label: "Visitor View", icon: Eye },
    { id: "print", label: "Print Preview", icon: Printer },
    { id: "social", label: "OG Social Card", icon: Share2 },
  ];

  return (
    <div
      className="inline-flex rounded-full border p-0.5 gap-0.5 no-print"
      style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
    >
      {options.map((o) => {
        const active = mode === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            aria-label={o.label}
            title={o.label}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: active ? "var(--bg-surface-elevated)" : "transparent",
              color: active ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            <o.icon className="h-3 w-3" />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}
