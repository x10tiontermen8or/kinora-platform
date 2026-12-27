import React from "react";

/** Smooth GPU-composited entrance animation on every route transition. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-enter">{children}</div>;
}
