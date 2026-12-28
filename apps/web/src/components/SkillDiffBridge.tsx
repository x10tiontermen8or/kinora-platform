"use client";

import React from "react";
import { ArrowLeftRight } from "lucide-react";

/** #11 Dual-side "What you give <-> What you get" skill exchange bridge badge. */
export function SkillDiffBridge({ give, get }: { give: string; get: string }) {
  return (
    <div
      className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-[10px]"
      style={{
        borderColor: "var(--card-hover-border)",
        backgroundColor: "var(--card-hover-glow)",
      }}
    >
      <span className="truncate font-semibold" style={{ color: "var(--text-primary)" }}>
        {give}
      </span>
      <ArrowLeftRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
      <span className="truncate font-semibold text-emerald-500">
        {get}
      </span>
    </div>
  );
}
