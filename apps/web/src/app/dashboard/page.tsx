"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { rankMatches } from "@kinora/matching";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coins,
  Compass,
  Layers,
  Repeat2,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { ScoreRing, SpotlightCard } from "@/components/MotionPrimitives";
import { BentoDashboardGrid } from "@/components/BentoDashboardGrid";
import { MiniExchangeMap } from "@/components/MiniExchangeMap";
import { NextBestActionRail } from "@/components/NextBestActionRail";
import { SafeWidgetBoundary } from "@/components/SafeWidgetBoundary";
import { TimeMoodBanner } from "@/components/TimeMoodBanner";
import { WeeklyGoalCard } from "@/components/WeeklyGoalCard";
import { SmartCopilotCard } from "@/components/SmartCopilotCard";
import { KINORA_EASE } from "@/lib/motion";
import {
  CANDIDATE_PROFILES,
  CURRENT_USER,
  INITIAL_EXCHANGES,
  INITIAL_LEDGER,
  INITIAL_MISSIONS,
} from "@/lib/mock-data";

const SKILL_DEMAND = [
  { name: "UI/UX Design", demand: 92, supply: 48 },
  { name: "Frontend Dev", demand: 86, supply: 64 },
  { name: "Arduino & IoT", demand: 78, supply: 35 },
  { name: "Growth Marketing", demand: 74, supply: 40 },
];

const FIRST_STEPS = [
  { step: "1", title: "Pick skills you teach & want", href: "/profile", done: true },
  { step: "2", title: "Send your first swap proposal", href: "/discover", done: false },
  { step: "3", title: "Ship proof & unlock paid gigs", href: "/missions", done: false },
];

export default function DashboardPage() {
  const { user, profile, walletBalance } = useAuth();
  const { t } = useI18n();
  const topMatch = useMemo(() => rankMatches(CURRENT_USER, CANDIDATE_PROFILES)[0], []);
  const previewBalance = useMemo(() => INITIAL_LEDGER.reduce((s, tx) => s + tx.amount, 0), []);
  const balance = user && walletBalance !== null ? walletBalance : previewBalance;
  const activeSwaps = INITIAL_EXCHANGES.filter(
    (e) => e.status === "ACTIVE" || e.status === "SUBMITTED",
  ).length;
  const openTasks = INITIAL_MISSIONS.flatMap((m) => m.tasks).filter(
    (t) => t.status !== "DONE",
  ).length;

  const firstName =
    profile?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    null;

  const translatedSteps = [
    { ...FIRST_STEPS[0], title: t("dash.step1") },
    { ...FIRST_STEPS[1], title: t("dash.step2") },
    { ...FIRST_STEPS[2], title: t("dash.step3") },
  ];

  const kpis = [
    { label: t("dash.kpiCredits"), value: `${balance} cr`, icon: Coins },
    { label: t("dash.kpiSwaps"), value: `${activeSwaps}`, icon: Repeat2 },
    { label: t("dash.kpiTasks"), value: `${openTasks}`, icon: Layers },
    { label: t("dash.kpiProof"), value: `${CURRENT_USER.reputation.completedCount}`, icon: Award },
  ];

  return (
    <AppShell
      eyebrow={firstName ? `Welcome back, ${firstName}` : t("dash.eyebrow")}
      title={t("dash.title")}
      subtitle={t("dash.subtitle")}
      showPreviewBanner
      action={
        <Link
          href={`/u/${profile?.username ?? "gaurav"}`}
          className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)]"
          style={{
            borderColor: "var(--border-default)",
            color: "var(--text-primary)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          {t("dash.viewProof")}
        </Link>
      }
    >
      {/* 1. Time-of-Day Adaptive Hero Aura */}
      <TimeMoodBanner name={firstName} />

      {/* 2. Single Focused Hero Match Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: KINORA_EASE }}
        className="surface-card mb-6 rounded-3xl p-6 md:p-8"
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${topMatch.candidate.accentGradient} text-base font-semibold text-white`}
            >
              {topMatch.candidate.initials}
            </div>
            <div>
              <span
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: "var(--accent-text)" }}
              >
                <Sparkles className="h-3.5 w-3.5" /> {t("dash.bestMatch")} · {topMatch.matchScore}%
              </span>
              <h2 className="mt-1 text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
                {t("dash.swapWith")} {topMatch.candidate.fullName}
              </h2>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {topMatch.reason}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: "var(--btn-primary-bg)",
                    color: "var(--btn-primary-text)",
                  }}
                >
                  {t("dash.startSwap")} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/discover"
                  className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)]"
                  style={{
                    borderColor: "var(--border-default)",
                    color: "var(--text-primary)",
                  }}
                >
                  <Compass className="h-3.5 w-3.5" /> {t("dash.exploreLoops")}
                </Link>
              </div>
            </div>
          </div>

          <div className="hidden sm:flex shrink-0 items-center justify-center">
            <ScoreRing score={topMatch.matchScore} size={84} strokeWidth={5} />
          </div>
        </div>
      </motion.section>

      {/* 2. Simple 3-Step Journey Strip */}
      <div className="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {translatedSteps.map((item, idx) => (
          <motion.div
            key={item.step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.32, delay: 0.08 + idx * 0.06, ease: KINORA_EASE }}
          >
            <Link
              href={item.href}
              className="surface-card flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-colors hover:border-[var(--accent)]"
            >
              {item.done ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              ) : (
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-semibold"
                  style={{
                    borderColor: "var(--border-default)",
                    color: "var(--text-secondary)",
                  }}
                >
                  {item.step}
                </span>
              )}
              <span className="text-xs font-medium flex-1" style={{ color: "var(--text-primary)" }}>
                {item.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--text-muted)" }} />
            </Link>
          </motion.div>
        ))}
      </div>

      {/* 3. Compact KPI Row */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k, idx) => {
          const Icon = k.icon;
          return (
            <motion.div
              key={k.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.32, delay: 0.16 + idx * 0.05, ease: KINORA_EASE }}
            >
              <SpotlightCard className="p-4 h-full">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                    {k.label}
                  </span>
                  <Icon className="h-3.5 w-3.5" style={{ color: "var(--accent-text)" }} />
                </div>
                <p className="text-2xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {k.value}
                </p>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>

      {/* 4. Customizable Modular Bento Workspace */}
      <BentoDashboardGrid
        items={[
          { id: "velocity", label: "Weekly Velocity", span: 1, node: <WeeklyGoalCard initialCompleted={activeSwaps} /> },
          { id: "copilot", label: "Blueprint Copilot", span: 1, node: <SmartCopilotCard /> },
          { id: "actions", label: "Next Best Actions", span: 1, node: <NextBestActionRail /> },
          { id: "loops", label: "Loop Constellation", span: 1, node: <SafeWidgetBoundary fallbackTitle="Loop map hit a snag"><MiniExchangeMap /></SafeWidgetBoundary> },
        ]}
      />

      <SpotlightCard className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <h2
            className="text-sm font-semibold flex items-center gap-2"
            style={{ color: "var(--text-primary)" }}
          >
            <TrendingUp className="h-4 w-4" style={{ color: "var(--accent-text)" }} />
            {t("dash.trending")}
          </h2>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
              {t("dash.wanted")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-sky-500" />
              {t("dash.offered")}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                    transition={{ duration: 0.65, delay: idx * 0.05, ease: KINORA_EASE }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                </div>
                <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${s.supply}%` }}
                    transition={{ duration: 0.65, delay: idx * 0.05 + 0.08, ease: KINORA_EASE }}
                    className="h-full rounded-full bg-sky-500"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </AppShell>
  );
}
