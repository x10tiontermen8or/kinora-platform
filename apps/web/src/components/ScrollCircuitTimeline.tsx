"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const STEPS = [
  { n: "01", title: "Map what you teach & want", desc: "Add your strengths and learning goals in 60 seconds." },
  { n: "02", title: "Unlock direct & 3-way swaps", desc: "SmartMatch finds reciprocal circles where everyone wins." },
  { n: "03", title: "Build inside live zero-recording rooms", desc: "Pair with P2P video, whiteboard, code pad, and timers." },
  { n: "04", title: "Turn proof into real opportunities", desc: "Peer-verified badges unlock missions and optional INR escrow." },
];

/** Scroll-triggered SVG vertical circuit line that draws itself along scroll progress. */
export function ScrollCircuitTimeline() {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 45%"],
  });
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section ref={ref} className="relative mx-auto max-w-3xl py-12 px-4">
      <div className="relative pl-12 space-y-6">
        <svg
          className="pointer-events-none absolute left-3 top-2 h-[calc(100%-1rem)] w-6"
          viewBox="0 0 24 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="12" y1="0" x2="12" y2="320" stroke="var(--border-subtle)" strokeWidth="2" />
          <motion.line
            x1="12"
            y1="0"
            x2="12"
            y2="320"
            stroke="var(--accent)"
            strokeWidth="2.5"
            style={{ pathLength }}
          />
        </svg>

        {STEPS.map((s) => (
          <div key={s.n} className="relative surface-card rounded-2xl p-5">
            <span
              className="absolute -left-[42px] top-6 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[9px] font-bold"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent)",
                color: "var(--accent)",
              }}
            >
              {s.n.slice(1)}
            </span>
            <p className="text-[10px] font-bold tracking-[0.2em]" style={{ color: "var(--accent-text)" }}>
              STEP {s.n}
            </p>
            <h4 className="mt-1 text-base font-semibold" style={{ color: "var(--text-primary)" }}>{s.title}</h4>
            <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
