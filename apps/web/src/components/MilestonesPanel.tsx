"use client";

import React from "react";
import { Award, CheckCircle2, Flame, RefreshCw, ShieldCheck } from "lucide-react";

interface Milestone {
  id: string;
  label: string;
  requirement: string;
  unlocked: boolean;
  icon: React.ElementType;
}

export function MilestonesPanel({
  completedSwaps,
  reliability,
  verifiedProofs = 0,
}: {
  completedSwaps: number;
  reliability: number;
  verifiedProofs?: number;
}) {
  const milestones: Milestone[] = [
    {
      id: "first",
      label: "First Swap",
      requirement: "Complete 1 verified exchange",
      unlocked: completedSwaps >= 1,
      icon: CheckCircle2,
    },
    {
      id: "pioneer",
      label: "3-Way Pioneer",
      requirement: "3+ completed collaborations",
      unlocked: completedSwaps >= 3,
      icon: RefreshCw,
    },
    {
      id: "shipper",
      label: "Verified Shipper",
      requirement: "1+ GitHub or Figma proof",
      unlocked: verifiedProofs >= 1,
      icon: Award,
    },
    {
      id: "streak",
      label: "On-Time Streak",
      requirement: "90%+ reliability rating",
      unlocked: reliability >= 90,
      icon: Flame,
    },
  ];

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <ShieldCheck className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Milestones
        </h3>
        <span className="text-[11px] font-medium tabular-nums" style={{ color: "var(--text-muted)" }}>
          {unlockedCount}/{milestones.length} unlocked
        </span>
      </div>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {milestones.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.id}
              className="flex items-center gap-3 rounded-xl border p-3"
              style={{
                borderColor: m.unlocked ? "rgba(16, 185, 129, 0.3)" : "var(--border-subtle)",
                backgroundColor: m.unlocked ? "rgba(16, 185, 129, 0.06)" : "var(--bg-surface-elevated)",
                opacity: m.unlocked ? 1 : 0.65,
              }}
            >
              <Icon
                className="h-4 w-4 shrink-0"
                style={{ color: m.unlocked ? "#10b981" : "var(--text-muted)" }}
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {m.label}
                </p>
                <p className="text-[10px] truncate" style={{ color: "var(--text-secondary)" }}>
                  {m.requirement}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
