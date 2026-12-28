"use client";

import React, { useEffect, useState } from "react";

/**
 * #3 Ambient Pointer-Reactive Mesh Surface
 * Crisp, GPU-friendly radial coordinate grid with prefers-reduced-motion fallback.
 */
export function AmbientMesh() {
  const [pos, setPos] = useState({ x: 50, y: 20 });

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        setPos({
          x: Math.round((e.clientX / window.innerWidth) * 100),
          y: Math.round((e.clientY / window.innerHeight) * 100),
        });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      aria-hidden="true"
      style={{
        background: `radial-gradient(640px circle at ${pos.x}% ${pos.y}%, var(--ambient-hover-glow), transparent 65%)`,
        transition: "background 120ms linear",
      }}
    />
  );
}
