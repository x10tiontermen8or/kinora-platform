"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Cpu, Database, Layers, ShieldCheck } from "lucide-react";

const LAYERS = [
  { name: "Proof & Escrow Ledger", sub: "Immutable Postgres RPC · 57 RLS tables", icon: ShieldCheck, color: "#10b981", zFlat: 0, zExploded: 0 },
  { name: "Realtime Room Sync", sub: "WebRTC live-only · Ephemeral streams", icon: Database, color: "#38bdf8", zFlat: 10, zExploded: 56 },
  { name: "SmartMatch Engine", sub: "2-way & 3-way circular graph ranking", icon: Cpu, color: "#a855f7", zFlat: 20, zExploded: 112 },
  { name: "Kinetic 3D Interface", sub: "React 19 · Framer Motion · 2-theme tokens", icon: Layers, color: "#ff6600", zFlat: 30, zExploded: 168 },
];

/**
 * Isometric 3D Exploding Layer Stack.
 * Hover or click toggle to explode 4 translucent glass plates apart vertically in 3D space.
 */
export function TiltStack3D() {
  const reduced = useReducedMotion();
  const [exploded, setExploded] = useState(false);

  return (
    <div className="surface-card rounded-3xl p-6 flex flex-col justify-between gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="editorial-kicker" style={{ color: "var(--accent-text)" }}>
            Isometric Stack 3D
          </p>
          <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            Hover the stack or click Explode to separate all 4 layers
          </p>
        </div>
        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className="rounded-full border px-3 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
          style={{
            borderColor: exploded ? "var(--accent)" : "var(--border-default)",
            backgroundColor: exploded ? "var(--accent-soft)" : "var(--bg-surface-elevated)",
            color: exploded ? "var(--accent-text)" : "var(--text-primary)",
          }}
        >
          {exploded ? "Collapse" : "Explode"}
        </button>
      </div>

      <div
        onMouseEnter={() => setExploded(true)}
        onMouseLeave={() => setExploded(false)}
        className="perspective-1200 relative flex h-64 items-center justify-center overflow-hidden"
      >
        <div
          className="preserve-3d relative h-32 w-60"
          style={{
            transform: reduced ? "none" : "rotateX(54deg) rotateZ(-36deg)",
          }}
        >
          {LAYERS.map((layer, idx) => {
            const Icon = layer.icon;
            const z = reduced ? idx * 8 : exploded ? layer.zExploded - 64 : layer.zFlat - 10;
            return (
              <motion.div
                key={layer.name}
                animate={
                  reduced
                    ? { y: idx * 36 - 50 }
                    : { z, scale: exploded ? 1.03 : 1 }
                }
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 22,
                  delay: idx * 0.03,
                }}
                className="absolute inset-0 flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-md"
                style={{
                  backgroundColor: "var(--depth-face-bg)",
                  borderColor: exploded ? layer.color : "var(--depth-edge)",
                  boxShadow: exploded
                    ? `0 18px 34px -10px var(--depth-shadow-base), 0 0 22px -6px ${layer.color}66`
                    : "0 6px 14px -6px var(--depth-shadow-base)",
                }}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${layer.color}22`, color: layer.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold" style={{ color: "var(--text-primary)" }}>
                    {layer.name}
                  </p>
                  <p className="truncate text-[10px]" style={{ color: "var(--text-secondary)" }}>
                    {layer.sub}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
