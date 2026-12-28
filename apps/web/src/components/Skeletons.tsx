"use client";

import React from "react";

export function StatSkeleton() {
  return (
    <div
      className="surface-card rounded-2xl p-5 animate-pulse"
      aria-hidden="true"
    >
      <div className="h-3 w-24 rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
      <div className="mt-3 h-8 w-16 rounded-lg" style={{ backgroundColor: "var(--bg-hover)" }} />
      <div className="mt-2 h-2.5 w-28 rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="surface-card rounded-2xl p-5 animate-pulse space-y-3" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl" style={{ backgroundColor: "var(--bg-hover)" }} />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-32 rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
          <div className="h-2.5 w-20 rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
        </div>
      </div>
      <div className="h-3 w-full rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
      <div className="h-3 w-3/4 rounded-full" style={{ backgroundColor: "var(--bg-hover)" }} />
    </div>
  );
}

export function ListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading content">
      {Array.from({ length: rows }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
