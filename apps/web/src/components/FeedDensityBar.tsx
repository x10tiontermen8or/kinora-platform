"use client";

import React from "react";
import { motion } from "framer-motion";
import { LayoutGrid, List, Newspaper } from "lucide-react";

export type FeedDensity = "editorial" | "grid" | "compact";

const MODES: Array<{ id: FeedDensity; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "editorial", label: "Editorial", icon: Newspaper },
  { id: "grid", label: "Grid", icon: LayoutGrid },
  { id: "compact", label: "Compact", icon: List },
];

/** Animated layout-density switcher for Proof Feed. */
export function FeedDensityBar({
  value,
  onChange,
  count,
}: {
  value: FeedDensity;
  onChange: (next: FeedDensity) => void;
  count: number;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
        Showing {count} verified {count === 1 ? "proof" : "proofs"}
      </span>
      <div
        className="inline-flex items-center rounded-full border p-0.5 gap-0.5"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
      >
        {MODES.map((m) => {
          const Icon = m.icon;
          const active = value === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange(m.id)}
              className="relative inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer"
              style={{ color: active ? "var(--text-primary)" : "var(--text-muted)" }}
            >
              {active && (
                <motion.span
                  layoutId="feed-density-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: "var(--bg-surface-elevated)" }}
                />
              )}
              <Icon className="relative h-3 w-3" />
              <span className="relative">{m.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
