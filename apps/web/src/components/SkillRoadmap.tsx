"use client";

import React from "react";
import { Award, CheckCircle2, Compass, Sparkles } from "lucide-react";

const STAGES = [
  { id: "beginner", label: "Beginner", desc: "Profile & 1 skill added", min: 0, icon: Compass },
  { id: "builder", label: "Builder", desc: "1+ verified swap", min: 1, icon: Sparkles },
  { id: "mentor", label: "Verified Mentor", desc: "5+ swaps & 90+ trust", min: 5, icon: CheckCircle2 },
  { id: "opp", label: "Opportunity Eligible", desc: "10+ swaps & mission proof", min: 10, icon: Award },
];

export function SkillRoadmap({ completedCount }: { completedCount: number }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {STAGES.map((stage, idx) => {
        const unlocked = completedCount >= stage.min;
        const Icon = stage.icon;
        return (
          <div
            key={stage.id}
            className={`rounded-2xl border p-4 transition-colors ${
              unlocked
                ? "border-emerald-400/25 bg-emerald-500/[0.06]"
                : "border-white/[0.08] bg-white/[0.02] opacity-70"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                0{idx + 1}
              </span>
              <Icon
                className={`h-4 w-4 ${unlocked ? "text-emerald-300" : "text-slate-600"}`}
              />
            </div>
            <p className="text-xs font-semibold text-white">{stage.label}</p>
            <p className="mt-1 text-[11px] text-slate-400">{stage.desc}</p>
          </div>
        );
      })}
    </div>
  );
}
