"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, CheckCircle2, Clock, Layers, Repeat2, Sparkles } from "lucide-react";

interface TriageItem {
  id: string;
  title: string;
  meta: string;
  cta: string;
  href: string;
  kind: "swap" | "task" | "drop";
}

const DEFAULT_QUEUE: TriageItem[] = [
  { id: "nba-1", title: "Review Ananya's swap proposal", meta: "Arduino ↔ UI/UX · 96% match", cta: "Open", href: "/exchanges", kind: "swap" },
  { id: "nba-2", title: "Advance active mission task to Done", meta: "Ship verified proof link", cta: "Open", href: "/missions", kind: "task" },
  { id: "nba-3", title: "Vote on weekend Skill-Drop theme", meta: "Live DB poll in Community", cta: "Vote", href: "/community", kind: "drop" },
];

/** Linear-style prioritized action triage rail with smooth dismiss transitions. */
export function NextBestActionRail() {
  const [items, setItems] = useState<TriageItem[]>(DEFAULT_QUEUE);

  const dismiss = (id: string) => setItems((prev) => prev.filter((x) => x.id !== id));

  return (
    <div className="surface-card rounded-2xl p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Next Best Actions
          </h3>
        </div>
        <span className="text-[10px] font-semibold tabular-nums" style={{ color: "var(--text-muted)" }}>
          {items.length} queued
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border p-4 text-xs" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)", color: "#10b981" }}>
          <CheckCircle2 className="h-4 w-4" /> Inbox zero — you&apos;re all caught up!
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const Icon = item.kind === "swap" ? Repeat2 : item.kind === "task" ? Layers : Clock;
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, x: 24, height: 0 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--accent)" }} />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                        {item.title}
                      </p>
                      <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                        {item.meta}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold text-white hover:opacity-90"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      {item.cta} <ArrowRight className="h-2.5 w-2.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => dismiss(item.id)}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
                      style={{ borderColor: "var(--border-default)", color: "var(--text-muted)" }}
                      aria-label={`Mark ${item.title} done`}
                    >
                      <Check className="h-3 w-3" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
