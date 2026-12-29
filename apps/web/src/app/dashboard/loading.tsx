import React from "react";
import { ListSkeleton, StatSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return (
    <div
      className="mx-auto max-w-6xl px-4 py-10 space-y-6"
      role="status"
      aria-label="Loading Dashboard"
    >
      <div className="space-y-2 max-w-md">
        <div className="skeleton-shimmer h-3 w-28 rounded-full" />
        <div className="skeleton-shimmer h-8 w-64 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4"><StatSkeleton /><StatSkeleton /><StatSkeleton /><StatSkeleton /></div><ListSkeleton rows={3} />
    </div>
  );
}
