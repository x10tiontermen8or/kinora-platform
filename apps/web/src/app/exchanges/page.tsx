"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import type { Exchange } from "@kinora/types";
import { CheckCircle2, Clock, Coins, RefreshCw, Repeat2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { INITIAL_EXCHANGES } from "@/lib/mock-data";

const TABS = ["ALL", "ACTIVE", "PENDING", "COMPLETED"] as const;
type Tab = (typeof TABS)[number];

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-sky-500/15 text-sky-300 border-sky-400/25",
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-400/25",
  SUBMITTED: "bg-violet-500/15 text-violet-300 border-violet-400/25",
  COMPLETED: "bg-emerald-500/15 text-emerald-300 border-emerald-400/25",
};

export default function ExchangesPage() {
  const [tab, setTab] = useState<Tab>("ALL");
  const [exchanges, setExchanges] = useState<Exchange[]>(INITIAL_EXCHANGES);

  const visible = exchanges.filter((ex) => {
    if (tab === "ALL") return true;
    if (tab === "ACTIVE") return ex.status === "ACTIVE" || ex.status === "SUBMITTED";
    return ex.status === tab;
  });

  const confirmMyPart = (exchangeId: string) => {
    setExchanges((prev) =>
      prev.map((ex) => {
        if (ex.id !== exchangeId) return ex;
        const participants = ex.participants.map((p) =>
          p.userId === "u-gaurav" ? { ...p, completionConfirmed: true } : p,
        );
        const allConfirmed = participants.every((p) => p.completionConfirmed);
        return {
          ...ex,
          participants,
          status: allConfirmed ? "COMPLETED" : ex.status === "PENDING" ? "ACTIVE" : ex.status,
          updatedAt: "Just now",
        };
      }),
    );
  };

  return (
    <AppShell
      eyebrow="Exchange Hub"
      title="Direct, credit, and circular swaps."
      subtitle="Every exchange requires mutual confirmation — credits and verified reputation only unlock once every participant signs off."
    >
      <div className="mb-7 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1">
        {TABS.map((t) => {
          const active = tab === t;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                active ? "text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="exchange-tab-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-white/12 border border-white/10"
                />
              )}
              <span className="relative z-10 capitalize">{t.toLowerCase()}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {visible.map((ex, i) => {
          const myParticipant = ex.participants.find((p) => p.userId === "u-gaurav");
          const Icon =
            ex.type === "CIRCULAR" ? RefreshCw : ex.type === "CREDIT" ? Coins : Repeat2;
          return (
            <motion.div
              key={ex.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: EASE_LUXURY }}
            >
              <SpotlightCard className="p-5 md:p-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      <Icon className="h-4.5 w-4.5 text-violet-300" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                            STATUS_STYLE[ex.status] ?? "border-white/10 text-slate-300"
                          }`}
                        >
                          {ex.status}
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">
                          {ex.type}
                          {ex.creditAmount ? ` · ${ex.creditAmount} credits` : ""}
                        </span>
                      </div>
                      <h3 className="mt-2 text-base font-semibold text-white">{ex.title}</h3>
                      <p className="mt-1 max-w-2xl text-sm text-slate-400">{ex.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    {ex.scheduleLabel}
                  </div>
                </div>

                {/* Participant confirmation rail */}
                <div className="mt-5 flex flex-col gap-3 border-t border-white/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {ex.participants.map((p) => (
                      <div
                        key={p.userId}
                        className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                          p.completionConfirmed
                            ? "border-emerald-400/25 bg-emerald-500/10 text-emerald-200"
                            : "border-white/10 bg-white/[0.03] text-slate-300"
                        }`}
                      >
                        <span className="font-semibold">{p.initials}</span>
                        <span className="text-slate-400">· {p.offers}</span>
                        {p.completionConfirmed && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        )}
                      </div>
                    ))}
                  </div>

                  {myParticipant && !myParticipant.completionConfirmed && ex.status !== "COMPLETED" ? (
                    <button
                      onClick={() => confirmMyPart(ex.id)}
                      className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#05070D] hover:bg-violet-100 transition-colors cursor-pointer shrink-0"
                    >
                      {ex.status === "PENDING" ? "Accept & join cycle" : "Confirm my completion"}
                    </button>
                  ) : ex.status !== "COMPLETED" ? (
                    <span className="text-xs text-slate-500 shrink-0">
                      Waiting for other participant(s)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 shrink-0">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified & logged
                    </span>
                  )}
                </div>
              </SpotlightCard>
            </motion.div>
          );
        })}
      </div>
    </AppShell>
  );
}
