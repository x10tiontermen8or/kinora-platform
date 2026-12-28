"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, CheckCircle2, Coins, Layers, RefreshCw } from "lucide-react";
import { KINORA_SPRING, KINORA_VIEWPORT } from "@/lib/motion";

const CYCLE_STEPS = [
  "You teach Arduino → Rohan",
  "Rohan teaches Growth → Ananya",
  "Ananya teaches UI/UX → You",
];

const MINI_KANBAN_STATES = ["To Do", "In Progress", "Done"] as const;

function AnimatedCounter({ target }: { target: number }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, KINORA_VIEWPORT);
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {val}
    </span>
  );
}

/**
 * Live Interactive Bento Showcase (replaces static screenshots):
 * 1) Clickable 3-way swap simulator
 * 2) Click/advance mini Kanban task card
 * 3) whileInView animated credit ledger counter
 */
export function InteractiveBento() {
  const [cycleIdx, setCycleIdx] = useState(0);
  const [kanbanIdx, setKanbanIdx] = useState(1);

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: "var(--accent-text)" }}
        >
          Interactive Preview
        </p>
        <h2
          className="mt-1 text-2xl font-semibold tracking-[-0.03em] md:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Try the core mechanics right here.
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* 1. Clickable 3-Way Swap Simulator */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.985 }}
          transition={KINORA_SPRING}
          onClick={() => setCycleIdx((i) => (i + 1) % CYCLE_STEPS.length)}
          className="surface-card rounded-2xl p-6 text-left cursor-pointer flex flex-col justify-between gap-4"
        >
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={{
                borderColor: "var(--border-default)",
                color: "var(--accent-text)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <RefreshCw className="h-3 w-3" /> 3-Way Loop Simulator
            </span>
            <p className="mt-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              {CYCLE_STEPS[cycleIdx]}
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Step {cycleIdx + 1} of 3 · click to trace the next hop
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {CYCLE_STEPS.map((_, idx) => (
              <span
                key={idx}
                className="h-1.5 flex-1 rounded-full transition-colors"
                style={{
                  backgroundColor: idx <= cycleIdx ? "var(--accent)" : "var(--ring-track)",
                }}
              />
            ))}
          </div>
        </motion.button>

        {/* 2. Interactive Mini Kanban Card */}
        <motion.button
          type="button"
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.985 }}
          transition={KINORA_SPRING}
          onClick={() => setKanbanIdx((i) => (i + 1) % MINI_KANBAN_STATES.length)}
          className="surface-card rounded-2xl p-6 text-left cursor-pointer flex flex-col justify-between gap-4"
        >
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={{
                borderColor: "var(--border-default)",
                color: "var(--text-secondary)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <Layers className="h-3 w-3" /> Deliverable Kanban
            </span>
            <div
              className="mt-4 rounded-xl border p-3.5"
              style={{
                borderColor: kanbanIdx === 2 ? "rgba(16,185,129,0.4)" : "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                  Ship landing prototype
                </span>
                {kanbanIdx === 2 ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <ArrowRight className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                )}
              </div>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                Status: <strong>{MINI_KANBAN_STATES[kanbanIdx]}</strong> · click to advance
              </p>
            </div>
          </div>
        </motion.button>

        {/* 3. Scroll-Triggered Animated Credit Ledger Counter */}
        <div className="surface-card rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={{
                borderColor: "rgba(16,185,129,0.3)",
                color: "#10b981",
                backgroundColor: "rgba(16,185,129,0.08)",
              }}
            >
              <Coins className="h-3 w-3" /> Immutable Ledger
            </span>
            <p
              className="mt-4 text-4xl font-semibold tracking-[-0.04em]"
              style={{ color: "var(--text-primary)" }}
            >
              +<AnimatedCounter target={100} />{" "}
              <span className="text-sm font-normal" style={{ color: "var(--text-muted)" }}>
                starter cr
              </span>
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
              Granted atomically on signup via Postgres trigger with paired debit/credit protection.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
