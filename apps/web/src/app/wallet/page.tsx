"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { CreditTransaction } from "@kinora/types";
import { ArrowDownLeft, ArrowUpRight, Database, Lock, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { INITIAL_LEDGER } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

const FILTERS = ["ALL", "IN", "OUT"] as const;
type Filter = (typeof FILTERS)[number];

export default function WalletPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, walletBalance } = useAuth();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [liveLedger, setLiveLedger] = useState<CreditTransaction[] | null>(null);

  useEffect(() => {
    if (!supabase || !user) {
      setLiveLedger(null);
      return;
    }
    supabase
      .from("credit_transactions")
      .select("id, entry_type, description, amount, idempotency_key, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setLiveLedger(
            data.map((row) => ({
              id: row.id,
              type: row.entry_type,
              counterparty: row.entry_type === "GRANT" ? "KINORA Foundation" : "Member Exchange",
              description: row.description ?? "Credit ledger entry",
              amount: Number(row.amount),
              idempotencyKey: row.idempotency_key,
              createdAt: new Date(row.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              }),
            })),
          );
        }
      });
  }, [supabase, user]);

  const ledger = liveLedger ?? INITIAL_LEDGER;
  const balance =
    user && walletBalance !== null
      ? walletBalance
      : ledger.reduce((sum, tx) => sum + tx.amount, 0);
  const earned = ledger.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = ledger.filter((t) => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const visible = ledger.filter((tx) => {
    if (filter === "IN") return tx.amount > 0;
    if (filter === "OUT") return tx.amount < 0;
    return true;
  });

  return (
    <AppShell
      eyebrow="Credits & Ledger"
      title="Every credit backed by an immutable entry."
      subtitle={
        user
          ? "Showing your real wallet balance and immutable PostgreSQL ledger entries."
          : "Preview mode · Sign in to receive +100 real starter credits in your Supabase ledger."
      }
      action={
        user ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
            <Database className="h-3.5 w-3.5" /> Live ledger
          </span>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 mb-8">
        <SpotlightCard
          spotlightColor="rgba(139,92,246,0.22)"
          className="lg:col-span-6 p-7 relative overflow-hidden"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-violet-500/20 blur-3xl" />
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300">
            Available Balance
          </p>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_LUXURY }}
            className="mt-3 text-5xl font-semibold tracking-[-0.04em] text-white tabular-nums"
          >
            {balance} <span className="text-lg font-normal text-slate-400">credits</span>
          </motion.p>
          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Server-verified atomic RPC
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-sky-400" />
              Idempotency-key protected
            </span>
          </div>
        </SpotlightCard>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <SpotlightCard className="p-6 flex flex-col justify-between">
            <p className="text-xs text-slate-400">Total earned</p>
            <div>
              <p className="text-3xl font-semibold text-emerald-300 tabular-nums">+{earned}</p>
              <p className="mt-1 text-[11px] text-slate-500">Swaps, grants & missions</p>
            </div>
          </SpotlightCard>
          <SpotlightCard className="p-6 flex flex-col justify-between">
            <p className="text-xs text-slate-400">Total spent</p>
            <div>
              <p className="text-3xl font-semibold text-slate-200 tabular-nums">-{spent}</p>
              <p className="mt-1 text-[11px] text-slate-500">Mentor sessions & reviews</p>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Ledger */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-4">
          <h2 className="text-sm font-semibold text-white">Immutable transaction ledger</h2>
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-black/30 p-0.5">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  filter === f ? "bg-white/12 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {f === "ALL" ? "All" : f === "IN" ? "Credits in" : "Debits out"}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-white/[0.05]">
          {visible.map((tx, idx) => {
            const positive = tx.amount > 0;
            return (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_LUXURY }}
                className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                      positive
                        ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-slate-300"
                    }`}
                  >
                    {positive ? (
                      <ArrowDownLeft className="h-4 w-4" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{tx.counterparty}</p>
                    <p className="text-xs text-slate-400">{tx.description}</p>
                    <p className="mt-0.5 text-[10px] font-mono text-slate-600">
                      key: {tx.idempotencyKey}
                    </p>
                  </div>
                </div>
                <div className="text-left sm:text-right pl-12 sm:pl-0">
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      positive ? "text-emerald-300" : "text-slate-200"
                    }`}
                  >
                    {positive ? `+${tx.amount}` : tx.amount}
                  </p>
                  <p className="text-[11px] text-slate-500">{tx.createdAt}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
