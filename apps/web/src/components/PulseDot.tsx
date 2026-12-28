"use client";

import React from "react";

/**
 * Subtle restrained live indicator dot for active rooms, realtime feeds, and online presence.
 */
export function PulseDot({ color = "#10b981", size = 8 }: { color?: string; size?: number }) {
  return (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <span
        className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
        style={{ backgroundColor: color }}
      />
      <span
        className="relative inline-flex rounded-full"
        style={{ width: size, height: size, backgroundColor: color }}
      />
    </span>
  );
}
