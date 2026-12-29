"use client";

import React, { useMemo, useState } from "react";
import type { CreditTransaction } from "@kinora/types";

/** Stripe-grade interactive SVG area spline chart with hover crosshair scrubber. */
export function CreditSplineChart({ ledger }: { ledger: CreditTransaction[] }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = useMemo(() => {
    const ordered = [...ledger].reverse();
    let running = 0;
    const pts = ordered.map((tx) => {
      running += tx.amount;
      return { label: tx.createdAt, desc: tx.description, value: running, delta: tx.amount };
    });
    if (pts.length === 0) return [{ label: "Start", desc: "Opening balance", value: 0, delta: 0 }];
    if (pts.length === 1) return [{ label: "Start", desc: "Opening", value: 0, delta: 0 }, pts[0]];
    return pts;
  }, [ledger]);

  const width = 620;
  const height = 160;
  const padX = 16;
  const padY = 18;
  const maxVal = Math.max(20, ...series.map((p) => p.value));
  const minVal = Math.min(0, ...series.map((p) => p.value));
  const span = Math.max(1, maxVal - minVal);

  const coords = series.map((p, i) => ({
    x: padX + (i / Math.max(1, series.length - 1)) * (width - padX * 2),
    y: padY + (1 - (p.value - minVal) / span) * (height - padY * 2),
    ...p,
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height - padY} L ${coords[0].x.toFixed(1)} ${height - padY} Z`;
  const active = hoverIdx !== null ? coords[hoverIdx] : coords[coords.length - 1];

  return (
    <div className="surface-card rounded-2xl p-5 mb-8 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Cumulative Credit Velocity
          </h2>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Hover across points to scrub running non-cash balance history.
          </p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold tabular-nums" style={{ color: "var(--accent)" }}>
            {active.value} cr
          </p>
          <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
            {active.label} · {active.delta >= 0 ? `+${active.delta}` : active.delta} cr
          </p>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-40 overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
        role="img"
        aria-label="Cumulative credit balance area chart"
      >
        <defs>
          <linearGradient id="kinora-spline-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#kinora-spline-fill)" />
        <path d={linePath} fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinejoin="round" />

        {hoverIdx !== null && (
          <line
            x1={coords[hoverIdx].x}
            y1={padY}
            x2={coords[hoverIdx].x}
            y2={height - padY}
            stroke="var(--border-default)"
            strokeDasharray="4 4"
          />
        )}

        {coords.map((c, i) => (
          <g key={`${c.label}-${i}`} onMouseEnter={() => setHoverIdx(i)} className="cursor-crosshair">
            <rect
              x={c.x - 20}
              y={0}
              width={40}
              height={height}
              fill="transparent"
            />
            <circle
              cx={c.x}
              cy={c.y}
              r={hoverIdx === i ? 5 : 3}
              fill="var(--bg-surface)"
              stroke="var(--accent)"
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
