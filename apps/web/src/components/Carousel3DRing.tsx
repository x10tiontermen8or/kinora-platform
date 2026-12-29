"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

const RING_ITEMS = [
  { name: "Ananya Verma", role: "UI/UX Systems", match: 96, gradient: "from-fuchsia-500 to-violet-500", initials: "AV" },
  { name: "Meera Nair", role: "Frontend & Motion", match: 93, gradient: "from-sky-500 to-cyan-400", initials: "MN" },
  { name: "Rohan Mehta", role: "Growth Marketing", match: 92, gradient: "from-amber-400 to-orange-500", initials: "RM" },
  { name: "Kabir Rao", role: "CAD & Hardware", match: 89, gradient: "from-emerald-500 to-teal-400", initials: "KR" },
  { name: "Dev Kulkarni", role: "Expo & Mobile", match: 88, gradient: "from-rose-500 to-pink-400", initials: "DK" },
  { name: "Gaurav Sharma", role: "Supabase & APIs", match: 94, gradient: "from-orange-500 to-amber-400", initials: "GS" },
];

/**
 * Cylindrical 3D Rotating Carousel Ring.
 * Arranges 6 builder cards around a real Y-axis cylinder with pop-out front depth.
 */
export function Carousel3DRing() {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const count = RING_ITEMS.length;
  const step = 360 / count;
  const radius = 210;

  const rotateBy = (delta: number) => setIndex((i) => i + delta);
  const activePos = ((index % count) + count) % count;

  return (
    <div className="surface-card rounded-3xl p-6 overflow-x-clip">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="editorial-kicker inline-flex items-center gap-1" style={{ color: "var(--accent-text)" }}>
            <Sparkles className="h-3 w-3" /> 3D Builder Ring
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            Cycle cards through a 360° cylindrical showcase
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => rotateBy(-1)}
            aria-label="Rotate carousel left"
            className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => rotateBy(1)}
            aria-label="Rotate carousel right"
            className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="perspective-1200 relative mx-auto flex h-64 w-full items-center justify-center overflow-hidden">
        <motion.div
          animate={{ rotateY: reduced ? 0 : -index * step }}
          transition={{ type: "spring", stiffness: 120, damping: 20, mass: 1 }}
          className="preserve-3d relative h-44 w-40"
        >
          {RING_ITEMS.map((item, i) => {
            const angle = i * step;
            const rawDiff = Math.abs(i - activePos);
            const circDiff = Math.min(rawDiff, count - rawDiff);
            const isFront = circDiff === 0;
            const isRear = circDiff >= 2;
            const ringStyle = reduced
              ? {
                  opacity: isFront ? 1 : 0,
                  pointerEvents: (isFront ? "auto" : "none") as React.CSSProperties["pointerEvents"],
                }
              : {
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  opacity: isFront ? 1 : isRear ? 0.18 : 0.78,
                  zIndex: isFront ? 30 : isRear ? 5 : 15,
                };
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => setIndex(i)}
                className="backface-hidden depth-card-3d absolute inset-0 flex flex-col justify-between rounded-2xl border p-4 text-left cursor-pointer transition-opacity"
                style={{
                  ...ringStyle,
                  backgroundColor: "var(--bg-surface)",
                  borderColor: isFront ? "var(--accent)" : "var(--border-subtle)",
                }}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.gradient} text-xs font-bold text-white shadow-md`}>
                  {item.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold leading-tight" style={{ color: "var(--text-primary)" }}>
                    {item.name}
                  </p>
                  <p className="mt-0.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {item.role}
                  </p>
                </div>
                <span
                  className="inline-flex w-fit rounded-full px-2 py-0.5 text-[10px] font-bold"
                  style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                >
                  {item.match}% fit
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>

      {/* Ring position indicator */}
      <div className="mt-2 flex items-center justify-center gap-1.5">
        {RING_ITEMS.map((item, i) => (
          <button
            key={item.name}
            type="button"
            aria-label={`Focus ${item.name}`}
            onClick={() => setIndex(i)}
            className="h-1.5 rounded-full cursor-pointer transition-all"
            style={{
              width: i === activePos ? 22 : 6,
              backgroundColor: i === activePos ? "var(--accent)" : "var(--border-default)",
            }}
          />
        ))}
      </div>
    </div>
  );
}
