"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const RIM_SLICES = [-5, -3.5, -2, -0.5, 1, 2.5, 4, 5.5];

/**
 * True extruded 3D KINORA Credit Coin with stacked metallic rim slices,
 * embossed front crest, minted back value, and spin-on-click spring physics.
 */
export function ProofCoin3D({ balance }: { balance: number }) {
  const reduced = useReducedMotion();
  const [spins, setSpins] = useState(0);

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => setSpins((s) => s + 1)}
        title="Click to flip 3D credit coin"
        aria-label={`Flip 3D credit coin showing ${balance} credits`}
        className="perspective-800 relative h-20 w-20 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-full"
      >
        <motion.div
          animate={{ rotateY: reduced ? 0 : spins * 540, rotateX: reduced ? 0 : 12 }}
          whileHover={reduced ? undefined : { scale: 1.1, rotateX: 22 }}
          transition={{ type: "spring", stiffness: 120, damping: 14 }}
          className="preserve-3d relative h-full w-full"
        >
          {/* Metallic extruded rim stack */}
          {RIM_SLICES.map((z) => (
            <div
              key={z}
              aria-hidden="true"
              className="absolute inset-0 rounded-full"
              style={{
                transform: `translateZ(${z}px)`,
                background:
                  "linear-gradient(135deg, #c2410c 0%, #fb923c 45%, #7c2d12 100%)",
                border: "1px solid rgba(255,255,255,0.28)",
              }}
            />
          ))}

          {/* Front Face */}
          <div
            className="coin-rim-face flex flex-col items-center justify-center rounded-full border-2 shadow-inner"
            style={{
              transform: "translateZ(6.5px)",
              borderColor: "#fed7aa",
              background:
                "radial-gradient(circle at 30% 25%, #ffb366 0%, #ff6600 58%, #9a3412 100%)",
            }}
          >
            <span className="text-xl font-black tracking-tight text-white drop-shadow">
              K
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-orange-100">
              Credit
            </span>
          </div>

          {/* Back Face */}
          <div
            className="coin-rim-face flex flex-col items-center justify-center rounded-full border-2"
            style={{
              transform: "rotateY(180deg) translateZ(6.5px)",
              borderColor: "#e9d5ff",
              background:
                "radial-gradient(circle at 30% 25%, #c4b5fd 0%, #7c3aed 60%, #4c1d95 100%)",
            }}
          >
            <span className="text-sm font-black text-white tabular-nums">{balance}</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-violet-100">
              Non-cash
            </span>
          </div>
        </motion.div>
      </button>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em]" style={{ color: "var(--accent-text)" }}>
          Tap coin to spin 3D
        </p>
        <p className="text-xs leading-snug" style={{ color: "var(--text-secondary)" }}>
          Extruded non-cash community token minted on swap completion.
        </p>
      </div>
    </div>
  );
}
