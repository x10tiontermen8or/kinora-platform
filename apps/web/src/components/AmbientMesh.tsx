"use client";

import React, { useEffect, useRef } from "react";

/**
 * Silky GPU-friendly Canvas 2D fluid aurora backdrop.
 * Shifts automatically between warm molten orange (Dark) and iridescent soft purple (Light).
 * Auto-pauses when tab is hidden or prefers-reduced-motion is enabled.
 */
export function AmbientMesh() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let t = 0;
    const resize = () => {
      canvas.width = Math.max(1, Math.floor(window.innerWidth * 0.5));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * 0.5));
    };
    resize();

    const draw = () => {
      if (!document.hidden && document.documentElement.getAttribute("data-motion") !== "reduced") {
        t += 0.008;
        const w = canvas.width;
        const h = canvas.height;
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        ctx.clearRect(0, 0, w, h);

        const orbs = isLight
          ? [
              { x: w * (0.28 + 0.16 * Math.sin(t)), y: h * (0.25 + 0.12 * Math.cos(t * 0.8)), r: w * 0.42, c: "rgba(139, 92, 246, 0.16)" },
              { x: w * (0.76 + 0.12 * Math.cos(t * 0.9)), y: h * (0.62 + 0.14 * Math.sin(t * 0.7)), r: w * 0.38, c: "rgba(167, 139, 250, 0.13)" },
              { x: w * (0.5 + 0.1 * Math.sin(t * 1.1)), y: h * (0.8 + 0.08 * Math.cos(t)), r: w * 0.34, c: "rgba(255, 102, 0, 0.06)" },
            ]
          : [
              { x: w * (0.25 + 0.16 * Math.sin(t)), y: h * (0.22 + 0.12 * Math.cos(t * 0.8)), r: w * 0.42, c: "rgba(255, 102, 0, 0.1)" },
              { x: w * (0.78 + 0.12 * Math.cos(t * 0.9)), y: h * (0.58 + 0.14 * Math.sin(t * 0.7)), r: w * 0.36, c: "rgba(255, 148, 77, 0.07)" },
              { x: w * (0.48 + 0.1 * Math.sin(t * 1.1)), y: h * (0.85 + 0.08 * Math.cos(t)), r: w * 0.3, c: "rgba(56, 189, 248, 0.05)" },
            ];

        for (const o of orbs) {
          const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
          g.addColorStop(0, o.c);
          g.addColorStop(1, "transparent");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      }
      raf = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-90"
    />
  );
}
