"use client";

import React from "react";
import { motion } from "framer-motion";
import type { MatchCompatibility } from "@kinora/types";

const AXES: Array<{ key: keyof MatchCompatibility; label: string }> = [
  { key: "complementary", label: "Skill Fit" },
  { key: "goals", label: "Goals" },
  { key: "availability", label: "Timing" },
  { key: "experience", label: "Level" },
  { key: "trust", label: "Trust" },
];

/** 5-axis animated SVG radar chart with directional label anchors guaranteed clear of vertices. */
export function MatchRadarChart({
  compatibility,
  size = 240,
}: {
  compatibility: MatchCompatibility;
  size?: number;
}) {
  const w = Math.max(size, 280);
  const h = 210;
  const cx = w / 2;
  const cy = h / 2 + 6;
  const maxR = 62;
  const labelR = maxR + 24;
  const step = (Math.PI * 2) / AXES.length;

  const point = (index: number, radius: number) => {
    const angle = -Math.PI / 2 + index * step;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius] as const;
  };

  const ringPoints = (pct: number) =>
    AXES.map((_, i) => point(i, (pct / 100) * maxR).join(",")).join(" ");

  const dataPoints = AXES.map((a, i) => {
    const v = Math.min(100, Math.max(0, compatibility[a.key] ?? 0));
    return point(i, (v / 100) * maxR).join(",");
  }).join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg
        width="100%"
        style={{ maxWidth: `${w}px` }}
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label="Compatibility radar chart"
      >
        {[25, 50, 75, 100].map((pct) => (
          <polygon
            key={pct}
            points={ringPoints(pct)}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth="1"
          />
        ))}
        {AXES.map((_, i) => {
          const [x, y] = point(i, maxR);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
          );
        })}
        <motion.polygon
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
          points={dataPoints}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {AXES.map((a, i) => {
          const val = Math.min(100, Math.max(0, Math.round(compatibility[a.key] ?? 0)));
          const [vx, vy] = point(i, (val / 100) * maxR);
          const [lx, ly] = point(i, labelR);
          const anchor = i === 0 ? "middle" : i === 1 || i === 2 ? "start" : "end";
          const dx = i === 1 || i === 2 ? -2 : i === 3 || i === 4 ? 2 : 0;
          const dy = i === 0 ? -4 : i === 2 || i === 3 ? 6 : 0;
          return (
            <g key={a.key}>
              <circle cx={vx} cy={vy} r="3.5" fill="var(--accent)" />
              <text
                x={lx + dx}
                y={ly + dy}
                textAnchor={anchor}
                dominantBaseline="middle"
                fontSize="11"
                fontWeight="600"
                fill="var(--text-secondary)"
              >
                {a.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
