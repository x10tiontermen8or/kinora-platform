"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { openPeekDrawer } from "./GlobalPeekDrawer";

const NODES = [
  { id: "you", label: "You", skill: "ESP32 / Fullstack", x: 160, y: 42, color: "#FF6600" },
  { id: "ananya", label: "Ananya", skill: "UI/UX Systems", x: 64, y: 146, color: "#8b5cf6" },
  { id: "rohan", label: "Rohan", skill: "Growth & Launch", x: 256, y: 146, color: "#0ea5e9" },
];

const EDGES = [
  { from: 0, to: 2, label: "Teaches Arduino" },
  { from: 2, to: 1, label: "Teaches Growth" },
  { from: 1, to: 0, label: "Teaches UI/UX" },
];

/** Mini live curved-Bezier exchange cycle map for the Dashboard. */
export function MiniExchangeMap() {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  return (
    <div className="surface-card rounded-2xl p-5 space-y-2">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Active Loop Constellation
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Click any builder to peek details without leaving Dashboard.
          </p>
        </div>
        <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
          3-way active
        </span>
      </div>

      <svg viewBox="0 0 320 185" className="w-full h-44" role="img" aria-label="3-way active skill swap graph">
        {EDGES.map((e, i) => {
          const a = NODES[e.from];
          const b = NODES[e.to];
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2 - (i === 1 ? -18 : 10);
          const hot = hoverIdx === i;
          return (
            <g key={e.label} onMouseEnter={() => setHoverIdx(i)} onMouseLeave={() => setHoverIdx(null)}>
              <path
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={hot ? "var(--accent)" : "var(--border-default)"}
                strokeWidth={hot ? 2.5 : 1.5}
                strokeDasharray="5 5"
              />
              <motion.circle
                cx={a.x}
                cy={a.y}
                r={hot ? 4 : 3}
                fill={hot ? "var(--accent)" : a.color}
                initial={{ cx: a.x, cy: a.y }}
                animate={{
                  cx: [a.x, mx, b.x],
                  cy: [a.y, my, b.y],
                }}
                transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.65, ease: "easeInOut" }}
              />
            </g>
          );
        })}

        {NODES.map((n) => (
          <g
            key={n.id}
            className="cursor-pointer"
            onClick={() =>
              openPeekDrawer({
                title: n.label,
                eyebrow: "Loop Participant",
                summary: `Active 3-way circular skill exchange contributor offering ${n.skill}.`,
                href: n.id === "you" ? "/profile" : "/discover",
                meta: [
                  { label: "Primary Skill", value: n.skill },
                  { label: "Cycle Status", value: "Active · Confirmed" },
                ],
              })
            }
          >
            <circle cx={n.x} cy={n.y} r="22" fill="var(--bg-surface-elevated)" stroke={n.color} strokeWidth="2.5" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
              {n.label}
            </text>
          </g>
        ))}
      </svg>

      {hoverIdx !== null && (
        <p className="text-center text-[11px] font-medium" style={{ color: "var(--accent)" }}>
          {EDGES[hoverIdx].label}
        </p>
      )}
    </div>
  );
}
