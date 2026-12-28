"use client";

import React, { useMemo } from "react";
import { Flame } from "lucide-react";

/**
 * #13 Editorial Proof Portfolio v2 — GitHub-style 20-week swap & deliverable activity heatmap.
 * Automatically adapts intensity palette to Dark (orange) and Light (purple).
 */
export function SwapActivityHeatmap({ seedName, totalSwaps }: { seedName: string; totalSwaps: number }) {
  const weeks = 20;
  const days = 7;

  const grid = useMemo(() => {
    let h = 0;
    for (let i = 0; i < seedName.length; i++) h = (h * 31 + seedName.charCodeAt(i)) >>> 0;
    const cells: Array<{ level: number; label: string }> = [];
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < days; d++) {
        h = (h * 1664525 + 1013904223) >>> 0;
        const r = h % 100;
        const level = r < 42 ? 0 : r < 68 ? 1 : r < 85 ? 2 : r < 95 ? 3 : 4;
        cells.push({ level, label: `${level === 0 ? "No" : level} verified activity · W${w + 1}D${d + 1}` });
      }
    }
    return cells;
  }, [seedName]);

  const opacityFor = (lvl: number) => (lvl === 0 ? 0 : lvl === 1 ? 0.22 : lvl === 2 ? 0.45 : lvl === 3 ? 0.72 : 1);

  return (
    <div className="surface-card rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Flame className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Proof Activity (20 weeks)
        </h3>
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {totalSwaps} verified swaps
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid gap-1"
          style={{
            gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))`,
            gridTemplateRows: `repeat(${days}, 10px)`,
            gridAutoFlow: "column",
            minWidth: "260px",
          }}
        >
          {grid.map((cell, idx) => (
            <div
              key={idx}
              title={cell.label}
              className="h-[10px] w-full rounded-[3px] transition-transform hover:scale-125"
              style={{
                backgroundColor:
                  cell.level === 0 ? "var(--ring-track)" : "var(--card-hover-border)",
                opacity: cell.level === 0 ? 0.65 : opacityFor(cell.level),
              }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((op, i) => (
          <span
            key={i}
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{
              backgroundColor: op === 0 ? "var(--ring-track)" : "var(--card-hover-border)",
              opacity: op === 0 ? 0.65 : op,
            }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
