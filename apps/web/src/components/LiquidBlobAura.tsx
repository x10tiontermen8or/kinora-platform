"use client";

import React from "react";
import { motion } from "framer-motion";

/** Slow morphing organic SVG blob adding depth behind featured showcase blocks. */
export function LiquidBlobAura({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <svg viewBox="0 0 400 400" className="h-full w-full opacity-55 blur-2xl">
        <defs>
          <linearGradient id="kinora-blob-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--card-hover-glow-strong)" />
            <stop offset="100%" stopColor="var(--ambient-hover-glow)" />
          </linearGradient>
        </defs>
        <motion.path
          fill="url(#kinora-blob-grad)"
          initial={{
            d: "M200,50 C290,50 350,120 340,210 C330,300 260,360 180,340 C100,320 50,250 70,160 C90,70 120,50 200,50 Z",
          }}
          animate={{
            d: [
              "M200,50 C290,50 350,120 340,210 C330,300 260,360 180,340 C100,320 50,250 70,160 C90,70 120,50 200,50 Z",
              "M220,60 C310,90 360,170 320,250 C280,330 200,350 120,310 C40,270 55,180 100,110 C145,40 150,40 220,60 Z",
              "M180,45 C270,40 345,105 335,195 C325,285 250,355 165,335 C80,315 45,235 80,145 C115,55 110,50 180,45 Z",
              "M200,50 C290,50 350,120 340,210 C330,300 260,360 180,340 C100,320 50,250 70,160 C90,70 120,50 200,50 Z",
            ],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </svg>
    </div>
  );
}
