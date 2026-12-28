"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";

const SKILL_POOL = [
  "UI/UX Design",
  "Frontend Dev",
  "Backend APIs",
  "Arduino & IoT",
  "PCB Design",
  "Growth Marketing",
  "3D CAD",
  "Video Editing",
];

/**
 * #14 Interactive Visual Onboarding Skill-Graph
 * Click orbiting skills to assign Teach / Learn around your center node with live match estimate.
 */
export function OnboardingSkillGraph({
  offered,
  needed,
  onToggle,
}: {
  offered: string[];
  needed: string[];
  onToggle: (skill: string, kind: "OFFER" | "NEED") => void;
}) {
  const [mode, setMode] = useState<"OFFER" | "NEED">("OFFER");
  const estimatedMatches = Math.min(24, Math.max(1, offered.length * 3 + needed.length * 2));

  return (
    <div
      className="rounded-2xl border p-4 space-y-4"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface-elevated)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-full border p-0.5" style={{ borderColor: "var(--border-subtle)" }}>
          {(["OFFER", "NEED"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className="rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer"
              style={{
                backgroundColor: mode === m ? (m === "OFFER" ? "var(--accent)" : "#0EA5E9") : "transparent",
                color: mode === m ? "#FFFFFF" : "var(--text-secondary)",
              }}
            >
              {m === "OFFER" ? "Tap to Teach" : "Tap to Learn"}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-500">
          <Sparkles className="h-3 w-3" /> ~{estimatedMatches} live matches
        </span>
      </div>

      {/* Radial Visual Graph */}
      <div className="relative mx-auto flex h-56 max-w-md items-center justify-center">
        {/* Center You Node */}
        <div
          className="z-10 flex h-16 w-16 items-center justify-center rounded-full text-xs font-bold text-white shadow-lg"
          style={{ backgroundColor: "var(--accent)" }}
        >
          YOU
        </div>

        {/* Orbiting Skill Nodes */}
        {SKILL_POOL.map((skill, idx) => {
          const angle = (idx / SKILL_POOL.length) * Math.PI * 2 - Math.PI / 2;
          const x = Math.cos(angle) * 40;
          const y = Math.sin(angle) * 38;
          const isOffer = offered.includes(skill);
          const isNeed = needed.includes(skill);
          return (
            <button
              key={skill}
              type="button"
              onClick={() => onToggle(skill, mode)}
              style={{
                left: `${50 + x}%`,
                top: `${50 + y}%`,
                transform: "translate(-50%, -50%)",
                borderColor: isOffer ? "var(--accent)" : isNeed ? "#0EA5E9" : "var(--border-default)",
                backgroundColor: isOffer
                  ? "rgba(255,102,0,0.16)"
                  : isNeed
                    ? "rgba(14,165,233,0.16)"
                    : "var(--bg-surface)",
                color: "var(--text-primary)",
              }}
              className="absolute rounded-full border px-2.5 py-1 text-[10px] font-medium whitespace-nowrap cursor-pointer transition-transform hover:scale-105"
            >
              {skill}
            </button>
          );
        })}
      </div>
    </div>
  );
}
