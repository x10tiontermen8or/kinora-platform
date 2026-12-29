"use client";

import React from "react";
import { Award, Flame, Layers, ShieldCheck } from "lucide-react";

interface BadgeDef {
  id: string;
  label: string;
  icon: React.ElementType;
  tone: string;
}

export function TrustBadges({
  completedCount,
  reliability,
  verified,
}: {
  completedCount: number;
  reliability: number;
  verified: boolean;
}) {
  const badges: BadgeDef[] = [];
  if (verified) {
    badges.push({ id: "verified", label: "Verified Builder", icon: ShieldCheck, tone: "text-sky-500" });
  }
  if (completedCount >= 5) {
    badges.push({ id: "swaps", label: "5+ Completed Swaps", icon: Award, tone: "text-violet-500" });
  }
  if (reliability >= 92) {
    badges.push({ id: "streak", label: "Zero Ghosting", icon: Flame, tone: "text-amber-500" });
  }
  if (completedCount >= 10) {
    badges.push({ id: "mission", label: "Mission Lead", icon: Layers, tone: "text-emerald-500" });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((b) => {
        const Icon = b.icon;
        return (
          <span
            key={b.id}
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: "var(--bg-surface-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            <Icon className={`h-3.5 w-3.5 ${b.tone}`} />
            {b.label}
          </span>
        );
      })}
    </div>
  );
}
