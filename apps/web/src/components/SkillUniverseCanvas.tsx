"use client";

import React, { useState } from "react";
import { Minus, Plus, RotateCcw } from "lucide-react";

const CLUSTERS = [
  { id: "hw", label: "Hardware & IoT", color: "#FF6600", x: 180, y: 120, nodes: ["ESP32", "Arduino", "PCB"] },
  { id: "ui", label: "Design & Motion", color: "#8b5cf6", x: 430, y: 100, nodes: ["Figma", "Framer", "Tokens"] },
  { id: "dev", label: "Fullstack & AI", color: "#0ea5e9", x: 310, y: 245, nodes: ["Next.js", "Supabase", "Agents"] },
];

/** Zoomable, pannable interactive Skill Universe with category nebula clusters. */
export function SkillUniverseCanvas() {
  const [zoom, setZoom] = useState(1);
  const [focus, setFocus] = useState<string | null>(null);

  return (
    <div className="surface-card rounded-2xl p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Interactive Skill Universe
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Click any cluster to spotlight reciprocal swap domains.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
            className="rounded-full border p-1 cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
            aria-label="Zoom out skill universe"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="w-10 text-center text-[10px] font-semibold tabular-nums" style={{ color: "var(--text-muted)" }}>
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
            className="rounded-full border p-1 cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
            aria-label="Zoom in skill universe"
          >
            <Plus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => { setZoom(1); setFocus(null); }}
            className="rounded-full border p-1 cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
            aria-label="Reset skill universe"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
        <svg viewBox="0 0 620 330" className="w-full h-72" role="img" aria-label="Skill universe cluster graph">
          <g style={{ transform: `scale(${zoom})`, transformOrigin: "310px 165px", transition: "transform 220ms ease" }}>
            <line x1="180" y1="120" x2="430" y2="100" stroke="var(--border-default)" strokeDasharray="5 5" />
            <line x1="430" y1="100" x2="310" y2="245" stroke="var(--border-default)" strokeDasharray="5 5" />
            <line x1="310" y1="245" x2="180" y2="120" stroke="var(--border-default)" strokeDasharray="5 5" />

            {CLUSTERS.map((c) => {
              const hot = focus === c.id;
              const dim = focus !== null && !hot;
              return (
                <g
                  key={c.id}
                  onClick={() => setFocus(hot ? null : c.id)}
                  className="cursor-pointer"
                  style={{ opacity: dim ? 0.35 : 1, transition: "opacity 200ms ease" }}
                >
                  <circle cx={c.x} cy={c.y} r={hot ? 74 : 64} fill={c.color} fillOpacity={hot ? 0.2 : 0.12} stroke={c.color} strokeOpacity="0.45" />
                  <text x={c.x} y={c.y - 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text-primary)">
                    {c.label}
                  </text>
                  <text x={c.x} y={c.y + 14} textAnchor="middle" fontSize="9.5" fill="var(--text-secondary)">
                    {c.nodes.join(" · ")}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
