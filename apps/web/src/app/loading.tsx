import React from "react";
import { AmbientBackdrop } from "@/components/MotionPrimitives";

export default function Loading() {
  return (
    <div className="relative min-h-screen px-4 pt-24 pb-16">
      <AmbientBackdrop />
      <div className="mx-auto max-w-6xl space-y-8" role="status" aria-label="Loading page">
        {/* Header skeleton */}
        <div className="space-y-3 max-w-md">
          <div className="skeleton-shimmer h-3 w-28 rounded-full" />
          <div className="skeleton-shimmer h-9 w-72 rounded-2xl" />
          <div className="skeleton-shimmer h-4 w-full rounded-full" />
        </div>

        {/* Card grid skeleton */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="glass-panel rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-center gap-3">
                <div className="skeleton-shimmer h-10 w-10 rounded-xl" />
                <div className="space-y-2 flex-1">
                  <div className="skeleton-shimmer h-3.5 w-28 rounded-full" />
                  <div className="skeleton-shimmer h-2.5 w-20 rounded-full" />
                </div>
              </div>
              <div className="skeleton-shimmer h-3 w-full rounded-full" />
              <div className="skeleton-shimmer h-3 w-4/5 rounded-full" />
              <div className="flex gap-2 pt-2">
                <div className="skeleton-shimmer h-5 w-16 rounded-full" />
                <div className="skeleton-shimmer h-5 w-20 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
