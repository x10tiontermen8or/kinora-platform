import React from "react";
import { CardSkeleton, HeatmapSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-10 space-y-6"
      role="status"
      aria-label="Loading Profile"
    >
      <div className="space-y-2 max-w-md">
        <div className="skeleton-shimmer h-3 w-28 rounded-full" />
        <div className="skeleton-shimmer h-8 w-64 rounded-xl" />
      </div>
      <HeatmapSkeleton /><div className="grid grid-cols-1 gap-4 md:grid-cols-2"><CardSkeleton /><CardSkeleton /></div>
    </div>
  );
}
