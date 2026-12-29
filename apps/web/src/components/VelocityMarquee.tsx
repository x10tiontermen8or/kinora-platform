"use client";

import React, { useState } from "react";
import { motion, useScroll, useVelocity, useSpring, useTransform } from "framer-motion";

const ROW_A = [
  "ESP32 & IoT",
  "UI/UX Systems",
  "Next.js 15",
  "Framer Motion",
  "PCB Design",
  "Supabase RLS",
  "3-Way Swaps",
  "Proof Badges",
];

const ROW_B = [
  "React Native",
  "Growth Loops",
  "Design Tokens",
  "CAD Modeling",
  "AI Agents",
  "Zero-Recording Rooms",
  "Paid Escrow INR",
  "Open Badges",
];

/** Dual-row infinite marquee whose tilt/shift responds to scroll velocity and pauses on hover. */
export function VelocityMarquee() {
  const [paused, setPaused] = useState(false);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVel = useSpring(scrollVelocity, { stiffness: 200, damping: 32 });
  const skewX = useTransform(smoothVel, [-1500, 1500], [-3.5, 3.5]);

  return (
    <section
      aria-label="Trending ecosystem skills"
      className="relative my-10 overflow-hidden py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24" style={{ background: "linear-gradient(to right, var(--bg-canvas), transparent)" }} />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24" style={{ background: "linear-gradient(to left, var(--bg-canvas), transparent)" }} />

      <motion.div style={{ skewX }} className="space-y-3 will-change-transform">
        <div className={`kinora-marquee-track ${paused ? "kinora-marquee-paused" : ""}`}>
          {[...ROW_A, ...ROW_A, ...ROW_A].map((item, idx) => (
            <span
              key={`a-${idx}`}
              className="shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium tracking-tight"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: idx % 3 === 0 ? "var(--accent-text)" : "var(--text-secondary)",
              }}
            >
              {item}
            </span>
          ))}
        </div>

        <div className={`kinora-marquee-track kinora-marquee-reverse ${paused ? "kinora-marquee-paused" : ""}`}>
          {[...ROW_B, ...ROW_B, ...ROW_B].map((item, idx) => (
            <span
              key={`b-${idx}`}
              className="shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium tracking-tight"
              style={{
                backgroundColor: "var(--bg-surface-elevated)",
                borderColor: "var(--card-hover-border)",
                color: "var(--text-primary)",
              }}
            >
              {item}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
