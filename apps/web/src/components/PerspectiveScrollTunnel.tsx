"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Award, Compass, Repeat2, ShieldCheck, Sparkles, Video } from "lucide-react";

const MILESTONES = [
  { icon: Compass, label: "Discover", sub: "SmartMatch graph" },
  { icon: Repeat2, label: "3-Way Loop", sub: "Circular swaps" },
  { icon: Video, label: "Live Room", sub: "Zero recording" },
  { icon: ShieldCheck, label: "Verified Proof", sub: "GitHub & Figma" },
  { icon: Award, label: "Paid Escrow", sub: "INR milestones" },
];

/**
 * Scroll-driven 3D Z-Axis Depth Tunnel.
 * Wireframe depth portals expand and glide past the viewer as you scroll through the band.
 */
export function PerspectiveScrollTunnel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const ring1Scale = useTransform(scrollYProgress, [0, 1], [0.55, 1.45]);
  const ring2Scale = useTransform(scrollYProgress, [0, 1], [0.38, 1.25]);
  const ring3Scale = useTransform(scrollYProgress, [0, 1], [0.22, 1.05]);
  const coreY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const coreRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [14, 0, -10]);

  return (
    <section
      ref={containerRef}
      className="mx-auto max-w-6xl px-4 py-14"
      aria-label="KINORA 3D journey tunnel"
    >
      <div className="perspective-1200 relative overflow-hidden rounded-3xl border px-6 py-16 md:py-20"
        style={{
          borderColor: "var(--depth-edge)",
          background:
            "radial-gradient(circle at 50% 50%, var(--depth-glow) 0%, var(--bg-surface) 64%)",
        }}
      >
        {/* Concentric 3D wireframe frames expanding toward viewer on scroll */}
        {!reduced && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <motion.div
              style={{ scale: ring1Scale }}
              className="tunnel-ring-3d absolute h-64 w-64 md:h-80 md:w-80 rounded-[2.5rem] opacity-40"
            />
            <motion.div
              style={{ scale: ring2Scale }}
              className="tunnel-ring-3d absolute h-52 w-52 md:h-64 md:w-64 rounded-[2rem] opacity-60 rotate-12"
            />
            <motion.div
              style={{ scale: ring3Scale }}
              className="tunnel-ring-3d absolute h-40 w-40 md:h-48 md:w-48 rounded-[1.5rem] opacity-80 -rotate-12"
            />
          </div>
        )}

        <motion.div
          style={reduced ? undefined : { y: coreY, rotateX: coreRotateX }}
          className="relative z-10 mx-auto max-w-3xl text-center"
        >
          <p
            className="editorial-kicker inline-flex items-center gap-1.5"
            style={{ color: "var(--accent-text)" }}
          >
            <Sparkles className="h-3 w-3" /> Scroll Depth Tunnel
          </p>
          <h3
            className="mt-2 text-2xl font-bold tracking-tight md:text-4xl"
            style={{ color: "var(--text-primary)" }}
          >
            From first match to verified income.
          </h3>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {MILESTONES.map((m, idx) => {
              const Icon = m.icon;
              return (
                <motion.div
                  key={m.label}
                  initial={reduced ? undefined : { opacity: 0.9, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ delay: idx * 0.05, duration: 0.35 }}
                  whileHover={reduced ? undefined : { y: -6, scale: 1.05 }}
                  className="depth-card-3d rounded-2xl border p-3 text-center backdrop-blur-md"
                  style={{
                    backgroundColor: "var(--depth-face-bg)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  <div
                    className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    {m.label}
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {m.sub}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
