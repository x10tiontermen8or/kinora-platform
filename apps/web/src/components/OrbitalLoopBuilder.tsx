"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Clock, RefreshCw } from "lucide-react";
import type { CircularMatch } from "@kinora/types";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * #9 Interactive Orbital 3-Way Loop Builder.
 * Click any participant node to inspect their Teach <-> Learn edge inside the 48h TTL cycle.
 */
export function OrbitalLoopBuilder({
  match,
  invited,
  onInvite,
}: {
  match: CircularMatch;
  invited: boolean;
  onInvite: () => void;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const nodes = match.nodes.slice(0, 3);
  const selected = nodes[activeIdx] ?? nodes[0];

  // Triangle coordinates in 180x156 SVG viewBox
  const coords = [
    { x: 90, y: 26 },
    { x: 148, y: 124 },
    { x: 32, y: 124 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={KINORA_SPRING}
      className="surface-card rounded-2xl p-5 mb-8"
      style={{ borderColor: "var(--card-hover-border)" }}
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
        {/* Interactive orbital SVG ring */}
        <div className="md:col-span-4 flex justify-center">
          <svg viewBox="0 0 180 156" className="w-44 h-36 overflow-visible" aria-label="Interactive 3-way loop">
            <circle
              cx="90"
              cy="90"
              r="60"
              fill="none"
              stroke="var(--card-hover-border)"
              strokeWidth="1.5"
              strokeDasharray="5 4"
            />
            {coords.map((pt, i) => {
              const nxt = coords[(i + 1) % coords.length];
              const isEdgeActive = i === activeIdx;
              return (
                <line
                  key={`edge-${i}`}
                  x1={pt.x}
                  y1={pt.y}
                  x2={nxt.x}
                  y2={nxt.y}
                  stroke={isEdgeActive ? "var(--accent)" : "var(--border-default)"}
                  strokeWidth={isEdgeActive ? 2.5 : 1.5}
                />
              );
            })}
            {nodes.map((node, i) => {
              const pt = coords[i] ?? coords[0];
              const active = i === activeIdx;
              return (
                <g
                  key={node.profile.id}
                  onClick={() => setActiveIdx(i)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect ${node.profile.fullName}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setActiveIdx(i);
                  }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={active ? 22 : 18}
                    fill={active ? "var(--accent)" : "var(--bg-surface-elevated)"}
                    stroke={active ? "var(--accent)" : "var(--card-hover-border)"}
                    strokeWidth="2"
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 4}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={active ? "#FFFFFF" : "var(--text-primary)"}
                  >
                    {node.profile.initials}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Details & active edge inspector */}
        <div className="md:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: "var(--accent-text)" }}
            >
              <RefreshCw className="h-3 w-3" /> Interactive 3-Way Orbital Loop
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
              {match.score}% fit
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px]"
              style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
            >
              <Clock className="h-2.5 w-2.5" /> 48h acceptance TTL
            </span>
          </div>

          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            {match.summary}
          </p>

          {selected && (
            <div
              className="flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <strong style={{ color: "var(--text-primary)" }}>{selected.profile.fullName}</strong>
              <span style={{ color: "var(--text-muted)" }}>teaches</span>
              <span className="font-semibold" style={{ color: "var(--accent-text)" }}>
                {selected.teaches}
              </span>
              <ArrowRight className="h-3 w-3" style={{ color: "var(--text-muted)" }} />
              <span style={{ color: "var(--text-muted)" }}>learns</span>
              <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                {selected.learns}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Click any node to inspect · Escrow locks only once all 3 accept.
            </span>
            <button
              type="button"
              disabled={invited}
              onClick={onInvite}
              className="rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 disabled:cursor-default"
              style={
                invited
                  ? {
                      border: "1px solid rgba(16, 185, 129, 0.35)",
                      backgroundColor: "rgba(16, 185, 129, 0.12)",
                      color: "#10b981",
                    }
                  : {
                      backgroundColor: "var(--btn-primary-bg)",
                      color: "var(--btn-primary-text)",
                    }
              }
            >
              {invited ? "✓ Loop invited" : "Invite 3-way loop"}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
