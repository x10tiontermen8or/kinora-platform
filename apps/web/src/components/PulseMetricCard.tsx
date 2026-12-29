"use client";

import React from "react";
import { RollingCounter } from "./RollingCounter";

/** KPI metric card pairing rolling odometer digits with concentric sonar pulse ring. */
export function PulseMetricCard({
  label,
  value,
  suffix = "",
  icon: Icon,
  live = false,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ComponentType<{ className?: string }>;
  live?: boolean;
}) {
  return (
    <div className="surface-card relative overflow-hidden rounded-2xl p-4 h-full">
      <div className="flex items-center justify-between mb-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
          {live && (
            <span className="relative inline-flex h-2 w-2 items-center justify-center" aria-hidden="true">
              <span className="kinora-sonar-ring absolute inline-flex h-full w-full rounded-full" style={{ backgroundColor: "var(--accent)" }} />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
            </span>
          )}
          {label}
        </span>
        <span style={{ color: "var(--accent-text)" }}>
          <Icon className="h-3.5 w-3.5" />
        </span>
      </div>
      <p className="text-2xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
        <RollingCounter value={value} suffix={suffix} />
      </p>
    </div>
  );
}
