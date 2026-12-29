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

/** 5-axis animated SVG radar chart showing compatibility dimensions. */
export function MatchRadarChart({
  compatibility,
  size = 196,
}: {
  compatibility: MatchCompatibility;
  size?: number;
}) {
  const center = size / 2;
  const maxR = size * 0.27;
  const step = (Math.PI * 2) / AXES.length;

  const point = (index: number, value: number) => {
    const angle = -Math.PI / 2 + index * step;
    const r = (Math.min(100, Math.max(0, value)) / 100) * maxR;
    return [center + Math.cos(angle) * r, center + Math.sin(angle) * r] as const;
  };

  const ringPoints = (pct: number) =>
    AXES.map((_, i) => point(i, pct).join(",")).join(" ");

  const dataPoints = AXES.map((a, i) => point(i, compatibility[a.key] ?? 0).join(",")).join(" ");

  return (
    <div className="flex flex-col items-center">
      <svg width={size + 36} height={size + 24} viewBox={`-18 -12 ${size + 36} ${size + 24}`} role="img" aria-label="Compatibility radar chart">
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
          const [x, y] = point(i, 100);
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="var(--border-subtle)"
              strokeWidth="1"
            />
          );
        })}
        <motion.polygon
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${center}px ${center}px` }}
          points={dataPoints}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {AXES.map((a, i) => {
          const [lx, ly] = point(i, 152);
          const val = Math.round(compatibility[a.key] ?? 0);
          return (
            <g key={a.key}>
              <circle
                cx={point(i, val)[0]}
                cy={point(i, val)[1]}
                r="3"
                fill="var(--accent)"
              />
              <text
                x={lx}
                y={ly}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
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
