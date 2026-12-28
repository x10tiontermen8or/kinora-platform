"use client";

import React, { useEffect, useRef } from "react";

/**
 * Ambient pointer-following radial glow.
 * Dark mode uses warm orange; Light mode uses soft purple.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function KineticCursorGlow() {
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = glowRef.current;
    if (!el) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (document.documentElement.getAttribute("data-motion") === "reduced") return;

    let targetX = -400;
    let targetY = -400;
    let currentX = -400;
    let currentY = -400;
    let raf = 0;
    let active = false;

    const tick = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      el.style.transform = `translate3d(${currentX - 210}px, ${currentY - 210}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!active) {
        active = true;
        currentX = targetX;
        currentY = targetY;
        el.style.opacity = "1";
      }
    };

    const onLeave = () => {
      active = false;
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={glowRef}
      aria-hidden="true"
      className="kinetic-cursor-glow pointer-events-none fixed left-0 top-0 z-0 h-[420px] w-[420px] rounded-full opacity-0 transition-opacity duration-300"
    />
  );
}
