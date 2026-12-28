"use client";

import React from "react";

/** #5 Zero-layout-shift shimmer skeletons matching active theme hover aura */
export function StatSkeleton() {
  return (
    <div className="surface-card rounded-2xl p-5" aria-hidden="true">
      <div className="skeleton-shimmer h-3 w-24 rounded-full" />
      <div className="skeleton-shimmer mt-3 h-8 w-16 rounded-lg" />
      <div className="skeleton-shimmer mt-2 h-2.5 w-28 rounded-full" />
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="surface-card rounded-2xl p-5 space-y-3" aria-hidden="true">
      <div className="flex items-center gap-3">
        <div className="skeleton-shimmer h-10 w-10 rounded-xl" />
        <div className="flex-1 space-y-2">
          <div className="skeleton-shimmer h-3 w-32 rounded-full" />
          <div className="skeleton-shimmer h-2.5 w-20 rounded-full" />
        </div>
      </div>
      <div className="skeleton-shimmer h-3 w-full rounded-full" />
      <div className="skeleton-shimmer h-3 w-3/4 rounded-full" />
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

export function SplitPaneSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12" aria-busy="true" aria-label="Loading workspace">
      <div className="xl:col-span-7 space-y-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <div className="hidden xl:block xl:col-span-5">
        <div className="surface-card h-80 rounded-2xl p-6 space-y-4">
          <div className="skeleton-shimmer h-5 w-40 rounded-lg" />
          <div className="skeleton-shimmer h-24 w-full rounded-xl" />
          <div className="skeleton-shimmer h-10 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function KanbanSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading board">
      {Array.from({ length: 4 }).map((_, c) => (
        <div key={c} className="surface-card rounded-2xl p-3 space-y-2.5">
          <div className="skeleton-shimmer h-4 w-24 rounded-full" />
          <div className="skeleton-shimmer h-20 w-full rounded-xl" />
          <div className="skeleton-shimmer h-16 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}

export function HeatmapSkeleton() {
  return (
    <div className="surface-card rounded-2xl p-5 space-y-3" aria-busy="true" aria-label="Loading activity">
      <div className="skeleton-shimmer h-4 w-36 rounded-full" />
      <div className="skeleton-shimmer h-24 w-full rounded-xl" />
    </div>
  );
}
