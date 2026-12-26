"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Layers, RefreshCw, Repeat2 } from "lucide-react";
import { EASE_LUXURY } from "./MotionPrimitives";

type Mode = "direct" | "circular" | "mission";

const MODES: Array<{ id: Mode; label: string; icon: React.ElementType }> = [
  { id: "direct", label: "Direct Swap", icon: Repeat2 },
  { id: "circular", label: "3-Way Circle", icon: RefreshCw },
  { id: "mission", label: "Mission Team", icon: Layers },
];

export function OrbitalVisualizer() {
  const [mode, setMode] = useState<Mode>("circular");

  return (
    <div className="glass-panel relative overflow-hidden rounded-3xl p-5 md:p-7 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
      {/* Subtle top sheen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />

      {/* Header with mode switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
            Live Exchange Graph
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`relative rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  active ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="orb-mode-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-violet-500/25 border border-violet-400/35"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <m.icon className="h-3 w-3" />
                  {m.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Animated stage */}
      <div className="relative h-[280px] md:h-[310px] w-full flex items-center justify-center">
        {/* Soft pulsing core glow */}
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute h-44 w-44 rounded-full bg-violet-500/25 blur-3xl"
        />

        <AnimatePresence mode="wait">
          {mode === "circular" && (
            <motion.div
              key="circular"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.4, ease: EASE_LUXURY }}
              className="relative h-full w-full max-w-[440px]"
            >
              {/* Connecting SVG triangle with animated dash pulse */}
              <svg viewBox="0 0 400 280" className="absolute inset-0 h-full w-full">
                <defs>
                  <linearGradient id="cycleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#8B5CF6" />
                    <stop offset="50%" stopColor="#38BDF8" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 200 54 Q 320 110 318 216 Q 200 258 82 216 Q 80 110 200 54 Z"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="1.5"
                />
                <motion.path
                  d="M 200 54 Q 320 110 318 216 Q 200 258 82 216 Q 80 110 200 54 Z"
                  fill="none"
                  stroke="url(#cycleGrad)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray="65 320"
                  animate={{ strokeDashoffset: [0, -385] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
                />
              </svg>

              {/* Center badge */}
              <div className="absolute left-1/2 top-[54%] -translate-x-1/2 -translate-y-1/2 text-center">
                <div className="rounded-full border border-white/10 bg-[#0A0F1E]/90 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-violet-200 backdrop-blur-md">
                  94% cycle fit
                </div>
              </div>

              {/* Node A */}
              <NodePill
                className="left-1/2 top-2 -translate-x-1/2"
                initials="GS"
                name="Gaurav"
                tag="Teaches Arduino"
                gradient="from-violet-500 to-sky-400"
                delay={0}
              />
              {/* Node B */}
              <NodePill
                className="left-0 bottom-3 md:left-2"
                initials="RM"
                name="Rohan"
                tag="Teaches Growth"
                gradient="from-sky-500 to-emerald-400"
                delay={0.08}
              />
              {/* Node C */}
              <NodePill
                className="right-0 bottom-3 md:right-2"
                initials="AV"
                name="Ananya"
                tag="Teaches UI/UX"
                gradient="from-fuchsia-500 to-violet-500"
                delay={0.16}
              />
            </motion.div>
          )}

          {mode === "direct" && (
            <motion.div
              key="direct"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: EASE_LUXURY }}
              className="flex w-full max-w-[440px] flex-col items-center gap-6 px-2"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <NodePill
                  className="relative"
                  initials="GS"
                  name="Gaurav"
                  tag="Arduino & IoT"
                  gradient="from-violet-500 to-sky-400"
                  delay={0}
                />
                <div className="flex-1 flex flex-col items-center gap-1.5 px-2">
                  <motion.div
                    className="h-[2px] w-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-fuchsia-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, ease: EASE_LUXURY }}
                  />
                  <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.14em] text-slate-400">
                    Mutual match <ArrowRight className="h-3 w-3 text-violet-300" />
                  </span>
                </div>
                <NodePill
                  className="relative"
                  initials="AV"
                  name="Ananya"
                  tag="UI/UX Design"
                  gradient="from-fuchsia-500 to-violet-500"
                  delay={0.08}
                />
              </div>

              <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-white">Dual confirmation enabled</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Credits & proof unlock only after both confirm.
                  </p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
              </div>
            </motion.div>
          )}

          {mode === "mission" && (
            <motion.div
              key="mission"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, ease: EASE_LUXURY }}
              className="w-full max-w-[440px] space-y-3"
            >
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-white">Launch Site & Waitlist v1</p>
                  <p className="text-[11px] text-slate-400">4 contributors · 240 credit pool</p>
                </div>
                <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-medium text-violet-200 border border-violet-400/25">
                  In progress
                </span>
              </div>
              {[
                { role: "Coordinator & API", name: "Gaurav", pct: 90, color: "bg-violet-400" },
                { role: "UI/UX & Design System", name: "Ananya", pct: 100, color: "bg-emerald-400" },
                { role: "Motion & Frontend", name: "Meera", pct: 74, color: "bg-sky-400" },
                { role: "Narrative & Growth", name: "Rohan", pct: 60, color: "bg-indigo-400" },
              ].map((m, idx) => (
                <div
                  key={m.role}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-200 truncate">{m.role}</p>
                    <p className="text-[10px] text-slate-500">{m.name}</p>
                  </div>
                  <div className="flex items-center gap-2.5 w-28 shrink-0">
                    <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${m.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${m.pct}%` }}
                        transition={{ duration: 0.7, delay: idx * 0.08, ease: EASE_LUXURY }}
                      />
                    </div>
                    <span className="text-[10px] tabular-nums text-slate-400 w-7 text-right">
                      {m.pct}%
                    </span>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function NodePill({
  initials,
  name,
  tag,
  gradient,
  className = "",
  delay = 0,
}: {
  initials: string;
  name: string;
  tag: string;
  gradient: string;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE_LUXURY }}
      className={`${className.includes("relative") ? "relative" : "absolute"} ${className} flex items-center gap-2.5 rounded-2xl border border-white/12 bg-[#0B1120]/95 px-3 py-2.5 backdrop-blur-md shadow-[0_12px_30px_rgba(0,0,0,0.5)]`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} text-xs font-semibold text-white shadow-inner`}
      >
        {initials}
      </div>
      <div className="pr-1">
        <p className="text-xs font-semibold text-white leading-tight">{name}</p>
        <p className="text-[10px] text-slate-400 leading-tight mt-0.5 whitespace-nowrap">{tag}</p>
      </div>
    </motion.div>
  );
}
