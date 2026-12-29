"use client";

import React from "react";

/**
 * Theme-reactive conic border beam card (Linear / Vercel signature).
 * Warm orange beam in Dark mode; soft iridescent purple beam in Light mode.
 */
export function BorderBeamCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`kinora-border-beam rounded-3xl p-[1px] ${className}`}>
      <div
        className="h-full w-full rounded-[calc(1.5rem-1px)] p-6"
        style={{ backgroundColor: "var(--bg-surface)" }}
      >
        {children}
      </div>
    </div>
  );
}
