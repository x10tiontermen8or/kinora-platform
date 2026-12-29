"use client";

import React, { useEffect, useState } from "react";

interface Ripple {
  id: number;
  x: number;
  y: number;
}

/** Delicate click-coordinate radial shockwave ripple across the workspace. */
export function TapRipple() {
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seq = 0;
    const onPointerDown = (e: PointerEvent) => {
      if (document.documentElement.getAttribute("data-motion") === "reduced") return;
      const target = e.target as HTMLElement | null;
      if (!target || !target.closest("button, a")) return;
      const id = ++seq;
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 520);
    };
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150] overflow-hidden">
      {ripples.map((r) => (
        <span
          key={r.id}
          className="kinora-tap-ripple absolute rounded-full"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
}
