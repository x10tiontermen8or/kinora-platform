"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { rankMatches } from "@kinora/matching";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Coins,
  Layers,
  Repeat2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, ScoreRing, SpotlightCard } from "@/components/MotionPrimitives";
import { CANDIDATE_PROFILES, CURRENT_USER, INITIAL_EXCHANGES, INITIAL_LEDGER, INITIAL_MISSIONS } from "@/lib/mock-data";

const SKILL_DEMAND = [
  { name: "UI/UX Design", demand: 92, supply: 48 },
  { name: "Arduino & IoT", demand: 78, supply: 35 },
  { name: "Frontend Dev", demand: 86, supply: 64 },
  { name: "Growth Marketing", demand: 74, supply: 40 },
  { name: "Motion Design", demand: 68, supply: 28 },
];

export default function DashboardPage() {
  const topMatch = useMemo(() => rankMatches(CURRENT_USER, CANDIDATE_PROFILES)[0], []);
  const balance = useMemo(() => INITIAL_LEDGER.reduce((s, tx) => s + tx.amount, 0), []);
  const activeSwaps = INITIAL_EXCHANGES.filter((e) => e.status === "ACTIVE" || e.status === "SUBMITTED").length;
  const openTasks = INITIAL_MISSIONS.flatMap((m) => m.tasks).filter((t) => t.status !== "DONE").length;

  const kpis = [
    { label: "Credit balance", value: `${balance} cr`, delta: "+65 this week", icon: Coins },
    { label: "Active exchanges", value: `${activeSwaps}`, delta: "Dual confirm on", icon: Repeat2 },
    { label: "Open mission tasks", value: `${openTasks}`, delta: "2 active teams", icon: Layers },
    { label: "Verified proof", value: `${CURRENT_USER.reputation.completedCount}`, delta: "94% reliability", icon: Award },
  ];

  return (
    <AppShell
      eyebrow="Command Center"
      title="Everything moving across your circle."
      subtitle="Press ⌘K (or Ctrl+K) anywhere to jump fast, or switch Light/Dark personas in the top bar."
      showPreviewBanner
      action={
        <Link
          href="/u/gaurav"
          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          Share portfolio <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 mb-6">
        {kpis.map((k, i) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.04, ease: EASE_LUXURY }}
            >
              <SpotlightCard className="p-5 h-full">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
                    {k.label}
                  </span>
                  <Icon className="h-4 w-4" style={{ color: "var(--accent-text)" }} strokeWidth={1.8} />
                </div>
                <p
                  className="metric-number text-2xl font-semibold md:text-3xl"
                  style={{ color: "var(--text-primary)" }}
                >
                  {k.value}
                </p>
                <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {k.delta}
                </p>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <SpotlightCard className="lg:col-span-7 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <div>
              <h2
                className="text-sm font-semibold flex items-center gap-2"
                style={{ color: "var(--text-primary)" }}
              >
                <TrendingUp className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
                Live skill demand vs supply
              </h2>
              <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                Backed by Postgres view <code>vw_skill_demand</code>
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]" style={{ color: "var(--text-secondary)" }}>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                Demand
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" />
                Supply
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {SKILL_DEMAND.map((s, idx) => (
              <div key={s.name}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                    {s.name}
                  </span>
                  <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {s.demand}% / {s.supply}%
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.demand}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.05, ease: EASE_LUXURY }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  </div>
                  <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${s.supply}%` }}
                      transition={{ duration: 0.7, delay: idx * 0.05 + 0.08, ease: EASE_LUXURY }}
                      className="h-full rounded-full bg-sky-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SpotlightCard>

        <div className="lg:col-span-5 space-y-6">
          <SpotlightCard className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span
                className="text-[11px] font-semibold uppercase tracking-[0.16em] flex items-center gap-1.5"
                style={{ color: "var(--accent-text)" }}
              >
                <Sparkles className="h-3.5 w-3.5" /> Top match today
              </span>
              <ScoreRing score={topMatch.matchScore} size={48} strokeWidth={3.5} />
            </div>
            <div className="flex items-center gap-3">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${topMatch.candidate.accentGradient} text-xs font-semibold text-white`}
              >
                {topMatch.candidate.initials}
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                  {topMatch.candidate.fullName}
                </p>
                <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  {topMatch.candidate.location}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {topMatch.reason}
            </p>
            <Link
              href="/discover"
              className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
              }}
            >
              Open SmartMatch <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <h3 className="text-sm font-semibold mb-3" style={{ color: "var(--text-primary)" }}>
              Quick actions
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: "Propose swap", href: "/discover" },
                { label: "Open Kanban", href: "/missions" },
                { label: "Open chat", href: "/messages" },
                { label: "Paid gigs", href: "/opportunities" },
              ].map((act) => (
                <Link
                  key={act.label}
                  href={act.href}
                  className="rounded-xl border px-3 py-2.5 text-center text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: "var(--bg-surface-elevated)",
                    borderColor: "var(--border-default)",
                    color: "var(--text-primary)",
                  }}
                >
                  {act.label}
                </Link>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </AppShell>
  );
}
