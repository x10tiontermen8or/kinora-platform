"use client";

import React from "react";

export function PresenceBadge({
  online = true,
  typing = false,
}: {
  online?: boolean;
  typing?: boolean;
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium"
      style={{
        borderColor: online ? "rgba(16, 185, 129, 0.3)" : "var(--border-subtle)",
        backgroundColor: online ? "rgba(16, 185, 129, 0.08)" : "var(--bg-surface-elevated)",
        color: online ? "#10b981" : "var(--text-muted)",
      }}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${typing ? "animate-pulse" : ""}`}
        style={{ backgroundColor: online ? "#10b981" : "var(--text-muted)" }}
      />
      {typing ? "typing…" : online ? "Online" : "Offline"}
    </span>
  );
}
