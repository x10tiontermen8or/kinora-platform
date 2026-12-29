"use client";

import React, { useRef, useState } from "react";

/** Desktop draggable-gutter split pane (IDE / Figma style) that stacks cleanly on mobile. */
export function ResizableSplitPane({
  left,
  right,
  initialRatio = 58,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  initialRatio?: number;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState(initialRatio);
  const draggingRef = useRef(false);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    setRatio(Math.min(76, Math.max(36, Math.round(pct))));
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={onPointerMove}
      onPointerUp={() => { draggingRef.current = false; }}
      onPointerLeave={() => { draggingRef.current = false; }}
      className="flex flex-col gap-4 lg:flex-row lg:items-start lg:gap-0"
    >
      <div className="min-w-0 w-full lg:pr-2" style={{ flexBasis: `${ratio}%` }}>
        {left}
      </div>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize split pane"
        onPointerDown={() => { draggingRef.current = true; }}
        className="hidden lg:flex w-3 shrink-0 cursor-col-resize items-center justify-center self-stretch group"
      >
        <span
          className="h-12 w-1 rounded-full transition-colors group-hover:bg-[var(--accent)]"
          style={{ backgroundColor: "var(--border-default)" }}
        />
      </div>

      <div className="min-w-0 w-full flex-1 lg:pl-2">
        {right}
      </div>
    </div>
  );
}
