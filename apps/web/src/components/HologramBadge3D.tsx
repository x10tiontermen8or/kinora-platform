"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ShieldCheck, Sparkles } from "lucide-react";

/**
 * Iridescent 3D Holographic Foil Proof Badge.
 * Gimbal-tilts smoothly toward pointer while a prism foil sheen and floating wax seal pop outward.
 */
export function HologramBadge3D({
  name,
  handle,
  completedCount,
  reliability,
}: {
  name: string;
  handle: string;
  completedCount: number;
  reliability: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const rxRaw = useMotionValue(0);
  const ryRaw = useMotionValue(0);
  const rotateX = useSpring(rxRaw, { stiffness: 210, damping: 20 });
  const rotateY = useSpring(ryRaw, { stiffness: 210, damping: 20 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rxRaw.set(-py * 20);
    ryRaw.set(px * 22);
  };

  const reset = () => {
    setHovered(false);
    rxRaw.set(0);
    ryRaw.set(0);
  };

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="perspective-1000"
    >
      <motion.div
        style={reduced ? undefined : { rotateX, rotateY, transformStyle: "preserve-3d" }}
        animate={{ scale: hovered && !reduced ? 1.03 : 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 22 }}
        className="depth-card-3d relative overflow-hidden rounded-3xl border p-5"
      >
        {/* Solid theme surface underneath */}
        <div
          className="absolute inset-0 -z-10"
          style={{ backgroundColor: "var(--bg-surface)" }}
        />

        {/* Animated holographic foil overlay */}
        <div
          aria-hidden="true"
          className="hologram-foil-3d pointer-events-none absolute inset-0 opacity-75"
        />

        <div className="relative flex items-center justify-between gap-4" style={{ transformStyle: "preserve-3d" }}>
          <div style={{ transform: reduced ? undefined : "translateZ(20px)" }}>
            <p className="editorial-kicker inline-flex items-center gap-1" style={{ color: "var(--accent-text)" }}>
              <Sparkles className="h-3 w-3" /> Holographic Proof Pass
            </p>
            <h3 className="mt-1.5 text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              {name}
            </h3>
            <p className="text-xs font-mono" style={{ color: "var(--text-secondary)" }}>
              @{handle}
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-xs">
              <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                {completedCount} verified swaps
              </span>
              <span className="font-semibold text-emerald-500">
                {reliability}% reliability
              </span>
            </div>
          </div>

          {/* Floating embossed 3D seal */}
          <motion.div
            animate={
              reduced
                ? undefined
                : { z: hovered ? 42 : 24, rotate: hovered ? 8 : 0, scale: hovered ? 1.08 : 1 }
            }
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
            className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border-2 text-white shadow-xl"
            style={{
              borderColor: "rgba(255,255,255,0.45)",
              background: "linear-gradient(135deg, #ff6600 0%, #9333ea 100%)",
            }}
          >
            <ShieldCheck className="h-6 w-6" />
            <span className="mt-0.5 text-[8px] font-bold uppercase tracking-[0.14em]">
              Verified
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
