"use client";

import React from "react";
import Link from "next/link";
import { Award, CheckCircle2, Coins, Layers, RefreshCw, ShieldCheck } from "lucide-react";
import { FadeIn, ScoreRing, SpotlightCard } from "./MotionPrimitives";

export function BentoShowcase() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <FadeIn className="mb-10 max-w-xl">
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.2em]"
          style={{ color: "var(--accent-text)" }}
        >
          Built like a real OS
        </p>
        <h2
          className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] md:text-3xl"
          style={{ color: "var(--text-primary)" }}
        >
          Every workflow fits together cleanly.
        </h2>
      </FadeIn>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <FadeIn className="md:col-span-7">
          <Link href="/discover" className="block h-full">
            <SpotlightCard className="p-6 h-full flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className="text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: "var(--accent-text)" }}
                  >
                    SmartMatch Engine
                  </span>
                  <h3 className="mt-1.5 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                    Complementary scoring in &lt;1ms
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed max-w-md" style={{ color: "var(--text-secondary)" }}>
                    Ranks people by skill complementarity, shared goals, overlapping availability,
                    experience fit, and verified trust.
                  </p>
                </div>
                <ScoreRing score={96} size={58} strokeWidth={4} />
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["35% Skills", "25% Goals", "20% Time", "10% Exp", "10% Trust"].map((w) => (
                  <span
                    key={w}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-medium"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-surface-elevated)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {w}
                  </span>
                ))}
              </div>
            </SpotlightCard>
          </Link>
        </FadeIn>

        <FadeIn delay={0.05} className="md:col-span-5">
          <Link href="/discover" className="block h-full">
            <SpotlightCard className="p-6 h-full flex flex-col justify-between">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl border"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-surface-elevated)",
                  color: "var(--accent)",
                }}
              >
                <RefreshCw className="h-4.5 w-4.5" />
              </div>
              <div className="mt-5">
                <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  3-Way Circular Loops
                </h3>
                <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                  A teaches B, B teaches C, C teaches A. Zero commitment until all three accept.
                </p>
              </div>
            </SpotlightCard>
          </Link>
        </FadeIn>

        <FadeIn delay={0.08} className="md:col-span-4">
          <Link href="/wallet" className="block h-full">
            <SpotlightCard className="p-6 h-full">
              <Coins className="h-5 w-5 mb-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Immutable Credit Ledger
              </h3>
              <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                Atomic paired debit/credit entries with idempotency keys &amp; row-level locks.
              </p>
            </SpotlightCard>
          </Link>
        </FadeIn>

        <FadeIn delay={0.11} className="md:col-span-4">
          <Link href="/missions" className="block h-full">
            <SpotlightCard className="p-6 h-full">
              <Layers className="h-5 w-5 mb-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Mission Kanban
              </h3>
              <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                Form small teams, ship tasks together, and unlock shared proof-of-work records.
              </p>
            </SpotlightCard>
          </Link>
        </FadeIn>

        <FadeIn delay={0.14} className="md:col-span-4">
          <Link href="/u/gaurav" className="block h-full">
            <SpotlightCard className="p-6 h-full">
              <Award className="h-5 w-5 mb-4" style={{ color: "var(--accent)" }} />
              <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                Public Proof Résumé
              </h3>
              <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                Share <code>/u/username</code> backed by genuine mutual completions.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[10px] font-medium" style={{ color: "#059669" }}>
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Verified</span>
                <CheckCircle2 className="h-3.5 w-3.5 ml-1" />
                <span>5-axis trust</span>
              </div>
            </SpotlightCard>
          </Link>
        </FadeIn>
      </div>
    </section>
  );
}
