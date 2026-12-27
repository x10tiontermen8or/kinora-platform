"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { MatchRecommendation } from "@kinora/types";
import { ScoreRing } from "./MotionPrimitives";

/** Interactive glowing constellation view of top SmartMatch candidates. */
export function SkillGraphCanvas({
  matches,
  onSelect,
}: {
  matches: MatchRecommendation[];
  onSelect: (m: MatchRecommendation) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const center = { x: 50, y: 50 };

  const nodes = matches.slice(0, 6).map((m, i, arr) => {
    const angle = (i / Math.max(1, arr.length)) * Math.PI * 2 - Math.PI / 2;
    const radius = i % 2 === 0 ? 33 : 38;
    return {
      match: m,
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius,
    };
  });

  return (
    <div className="glass-panel relative h-[440px] w-full overflow-hidden rounded-3xl">
      {/* Connecting SVG edges */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        {nodes.map((n) => {
          const active = hoveredId === n.match.candidate.id;
          return (
            <line
              key={n.match.matchId}
              x1={center.x}
              y1={center.y}
              x2={n.x}
              y2={n.y}
              stroke={active ? "rgba(167,139,250,0.85)" : "rgba(255,255,255,0.12)"}
              strokeWidth={active ? "0.45" : "0.22"}
              strokeDasharray={n.match.isMutualDirect ? "0" : "1.2 1.2"}
            />
          );
        })}
      </svg>

      {/* Center user node */}
      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5"
        style={{ left: `${center.x}%`, top: `${center.y}%` }}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-sky-400 text-sm font-bold text-white shadow-[0_0_40px_rgba(139,92,246,0.55)]">
          YOU
        </div>
        <span className="rounded-full bg-black/60 px-2.5 py-0.5 text-[10px] font-medium text-slate-300 border border-white/10">
          Your SkillGraph
        </span>
      </div>

      {/* Candidate nodes */}
      {nodes.map((n, idx) => (
        <motion.button
          key={n.match.matchId}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.06, type: "spring", stiffness: 260, damping: 22 }}
          whileHover={{ scale: 1.08 }}
          onMouseEnter={() => setHoveredId(n.match.candidate.id)}
          onMouseLeave={() => setHoveredId(null)}
          onClick={() => onSelect(n.match)}
          style={{ left: `${n.x}%`, top: `${n.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-2xl border border-white/12 bg-[#0B101D]/90 px-3 py-2 backdrop-blur-md shadow-xl hover:border-violet-400/50 cursor-pointer"
        >
          <ScoreRing score={n.match.matchScore} size={34} strokeWidth={3} />
          <div className="text-left">
            <p className="text-xs font-semibold text-white whitespace-nowrap">
              {n.match.candidate.fullName.split(" ")[0]}
            </p>
            <p className="text-[10px] text-slate-400 whitespace-nowrap">
              {n.match.candidate.skillsOffered[0]?.skillName}
            </p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}
