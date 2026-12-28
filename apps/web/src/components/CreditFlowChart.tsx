"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { CreditTransaction } from "@kinora/types";
import { EASE_LUXURY } from "./MotionPrimitives";

const PERIODS = ["ALL", "30D", "7D"] as const;

function parseEntryAgeDays(label: string, nowMs: number): number | null {
  const normalized = label.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === "today" || normalized === "just now") return 0;
  if (normalized === "yesterday") return 1;
  const rel = normalized.match(/^(\d+)\s*(m|min|h|hr|d|w)\s*ago$/);
  if (rel) {
    const qty = Number(rel[1]);
    const unit = rel[2];
    if (unit === "d") return qty;
    if (unit === "w") return qty * 7;
    return 0;
  }
  const parsed = Date.parse(label);
  if (Number.isNaN(parsed)) return null;
  return Math.max(0, (nowMs - parsed) / 86_400_000);
}

/** #13 Interactive Credit Flow Breakdown Chart with period toggles. */
export function CreditFlowChart({ ledger }: { ledger: CreditTransaction[] }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>("ALL");

  const stats = useMemo(() => {
    const nowMs = Date.now();
    const maxDays = period === "7D" ? 7 : period === "30D" ? 30 : Infinity;
    const filtered =
      maxDays === Infinity
        ? ledger
        : ledger.filter((entry) => {
            const age = parseEntryAgeDays(entry.createdAt, nowMs);
            return age === null ? false : age <= maxDays;
          });

    const groups = [
      { label: "Grants", total: filtered.filter((l) => l.type === "GRANT" && l.amount > 0).reduce((s, l) => s + l.amount, 0), color: "#10b981" },
      { label: "Swaps Earned", total: filtered.filter((l) => l.type === "EXCHANGE_EARN").reduce((s, l) => s + l.amount, 0), color: "var(--accent)" },
      { label: "Missions", total: filtered.filter((l) => l.type === "MISSION_REWARD").reduce((s, l) => s + l.amount, 0), color: "#38bdf8" },
      { label: "Spent / Tips", total: filtered.filter((l) => l.amount < 0).reduce((s, l) => s + Math.abs(l.amount), 0), color: "#8b5cf6" },
    ];
    const maxVal = Math.max(10, ...groups.map((g) => g.total));
    return { groups, maxVal, count: filtered.length };
  }, [ledger, period]);

  return (
    <div className="surface-card rounded-2xl p-5 mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Credit Flow Breakdown
          </h2>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            {stats.count} {stats.count === 1 ? "entry" : "entries"} across non-cash ledger ({period})
          </p>
        </div>
        <div className="inline-flex rounded-full border p-0.5 gap-0.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}>
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className="rounded-full px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
              style={{
                backgroundColor: period === p ? "var(--bg-surface-elevated)" : "transparent",
                color: period === p ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.groups.map((g, i) => {
          const pct = Math.max(4, Math.round((g.total / stats.maxVal) * 100));
          return (
            <div key={g.label} className="space-y-2">
              <div className="flex items-end h-20 rounded-xl p-2" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${pct}%` }}
                  transition={{ duration: 0.6, delay: i * 0.06, ease: EASE_LUXURY }}
                  className="w-full rounded-lg"
                  style={{ backgroundColor: g.color }}
                  title={`${g.label}: ${g.total} cr`}
                />
              </div>
              <div className="flex items-baseline justify-between text-xs">
                <span style={{ color: "var(--text-secondary)" }}>{g.label}</span>
                <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {g.total}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
