"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Award, Layers, Repeat2 } from "lucide-react";

const CHAPTERS = [
  { icon: Repeat2, title: "01 · Reciprocal Matching", body: "Direct 1:1 swaps and 3-way circular loops ranked by real complementary skills, shared goals, and timezone overlap." },
  { icon: Layers, title: "02 · Collaborative Missions", body: "Move cards across Kanban, Gantt timelines, and zero-recording live rooms with shared whiteboards and code pads." },
  { icon: Award, title: "03 · Verifiable Proof", body: "Every finished session becomes a peer-signed Open Badge that unlocks optional INR paid milestone escrow." },
];

/** Scroll-choreographed sticky storytelling stage inspired by flagship product showcases. */
export function ScrollStoryStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.94, 1, 0.96]);
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [-1.5, 0, 1.5]);

  return (
    <section ref={containerRef} className="my-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-5 space-y-6">
        {CHAPTERS.map((ch) => (
          <div key={ch.title} className="surface-card rounded-2xl p-5 space-y-2">
            <ch.icon className="h-5 w-5" style={{ color: "var(--accent)" }} />
            <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>{ch.title}</h3>
            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{ch.body}</p>
          </div>
        ))}
      </div>

      <div className="lg:col-span-7 lg:sticky lg:top-24">
        <motion.div
          style={{ scale, rotate }}
          className="surface-card rounded-3xl p-8 md:p-10 space-y-4"
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--accent-text)" }}>
            Scroll-Synced Architecture
          </p>
          <h3 className="text-2xl md:text-3xl font-semibold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Skills compound faster than credentials.
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Non-cash credits keep learning accessible for every student and indie builder, while optional INR escrow lets proven teams monetize without inflated résumés.
          </p>
          <div className="grid grid-cols-3 gap-3 pt-2 text-center">
            {[
              { label: "Credit Economy", val: "0% fee" },
              { label: "Session Privacy", val: "Live only" },
              { label: "Proof Standard", val: "Open Badge" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border p-3" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
                <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{s.label}</p>
                <p className="text-sm font-bold mt-1" style={{ color: "var(--text-primary)" }}>{s.val}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
