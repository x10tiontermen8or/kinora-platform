"use client";

import React, { useState } from "react";
import { Calculator, Sparkles } from "lucide-react";

const AVG_CREDITS_PER_SESSION = 30;

/** Non-cash credit target planner estimating weeks to goal based on swap cadence. */
export function CreditGoalPlanner({ currentBalance }: { currentBalance: number }) {
  const [target, setTarget] = useState(Math.max(250, Math.ceil((currentBalance + 100) / 50) * 50));
  const [sessionsPerWeek, setSessionsPerWeek] = useState(2);

  const remaining = Math.max(0, target - currentBalance);
  const weeklyGain = sessionsPerWeek * AVG_CREDITS_PER_SESSION;
  const weeks = remaining === 0 ? 0 : Math.ceil(remaining / Math.max(1, weeklyGain));
  const pct = Math.min(100, Math.round((currentBalance / Math.max(1, target)) * 100));

  return (
    <div className="surface-card rounded-2xl p-5 mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Calculator className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Credit Goal Planner
          </h2>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Estimate how fast teaching swaps grow your non-cash learning credits (~{AVG_CREDITS_PER_SESSION} cr/session).
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
          <Sparkles className="h-3 w-3" />
          {weeks === 0 ? "Goal reached!" : `~${weeks} ${weeks === 1 ? "week" : "weeks"} to go`}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
            <span>Target balance</span>
            <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{target} cr</span>
          </div>
          <input
            type="range"
            min={100}
            max={1000}
            step={25}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="w-full accent-[#FF6600]"
          />
        </label>

        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
            <span>Teaching sessions / week</span>
            <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{sessionsPerWeek}x / wk (+{weeklyGain} cr)</span>
          </div>
          <input
            type="range"
            min={1}
            max={7}
            step={1}
            value={sessionsPerWeek}
            onChange={(e) => setSessionsPerWeek(Number(e.target.value))}
            className="w-full accent-[#FF6600]"
          />
        </label>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
          <span>Current: {currentBalance} cr ({pct}%)</span>
          <span>Gap: {remaining} cr</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${pct}%`, backgroundColor: weeks === 0 ? "#10b981" : "var(--accent)" }}
          />
        </div>
      </div>
    </div>
  );
}
