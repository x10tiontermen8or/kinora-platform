"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { CreditTransaction } from "@kinora/types";
import { ArrowDownLeft, ArrowUpRight, Database, Download, Lock, Send, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { CreditFlowChart } from "@/components/CreditFlowChart";
import { CreditGoalPlanner } from "@/components/CreditGoalPlanner";
import { CreditSplineChart } from "@/components/CreditSplineChart";
import { CreditTipModal } from "@/components/CreditTipModal";
import { LedgerStatementModal } from "@/components/LedgerStatementModal";
import { ProofCoin3D } from "@/components/ProofCoin3D";
import { useI18n } from "@/components/I18nProvider";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { RollingCounter } from "@/components/RollingCounter";
import { useToast } from "@/components/ToastProvider";
import { ErrorBanner } from "@/components/ui";
import { INITIAL_LEDGER } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

const FILTERS = ["ALL", "IN", "OUT"] as const;
type Filter = (typeof FILTERS)[number];

export default function WalletPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, walletBalance } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [tipOpen, setTipOpen] = useState(false);
  const [liveLedger, setLiveLedger] = useState<CreditTransaction[] | null>(null);
  const [ledgerError, setLedgerError] = useState<string | null>(null);

  const loadLedger = useCallback(async () => {
    if (!supabase || !user) {
      setLiveLedger(null);
      setLedgerError(null);
      return;
    }
    setLedgerError(null);
    const { data, error } = await supabase
      .from("credit_transactions")
      .select("id, entry_type, description, amount, idempotency_key, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setLedgerError(`Failed to load credit ledger: ${error.message}`);
      return;
    }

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
    } else {
      setLiveLedger([]);
    }
  }, [supabase, user]);

  useEffect(() => {
    loadLedger();
  }, [loadLedger]);

  const ledger = user ? (liveLedger ?? []) : INITIAL_LEDGER;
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

  const exportCsv = () => {
    const headers = ["Date", "Type", "Counterparty", "Description", "Amount", "IdempotencyKey"];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = visible.map((tx) =>
      [tx.createdAt, tx.type, tx.counterparty, tx.description, tx.amount, tx.idempotencyKey]
        .map(escape)
        .join(","),
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kinora-ledger.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast("Ledger exported as CSV.", "success");
  };

  return (
    <AppShell
      eyebrow={t("wal.eyebrow")}
      title={t("wal.title")}
      subtitle={user ? t("wal.subtitleLive") : t("wal.subtitlePreview")}
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTipOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer hover:opacity-90"
            style={{
              backgroundColor: "var(--btn-primary-bg)",
              color: "var(--btn-primary-text)",
            }}
          >
            <Send className="h-3 w-3" /> Send / Tip
          </button>
          <LedgerStatementModal ledger={ledger} balance={balance} />
          <button
            type="button"
            onClick={exportCsv}
            disabled={visible.length === 0}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
            style={{
              borderColor: "var(--border-default)",
              color: "var(--text-primary)",
              backgroundColor: "var(--bg-surface)",
            }}
          >
            <Download className="h-3.5 w-3.5" /> {t("wal.exportCsv")}
          </button>
          {user && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-500">
              <Database className="h-3.5 w-3.5" /> Live ledger
            </span>
          )}
        </div>
      }
      showPreviewBanner
    >
      {ledgerError && (
        <div className="mb-6">
          <ErrorBanner message={ledgerError} onRetry={loadLedger} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 mb-8">
        <SpotlightCard
          className="lg:col-span-6 p-7 relative overflow-hidden"
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.18em]"
            style={{ color: "var(--accent-text)" }}
          >
            {t("wal.balance")}
          </p>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_LUXURY }}
            className="mt-3 text-5xl font-semibold tracking-[-0.04em] tabular-nums"
            style={{ color: "var(--text-primary)" }}
          >
            <RollingCounter value={balance} />{" "}
            <span className="text-lg font-normal" style={{ color: "var(--text-muted)" }}>
              credits
            </span>
          </motion.p>
          <div className="mt-6">
            <ProofCoin3D balance={balance} />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-xs" style={{ color: "var(--text-secondary)" }}>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Server-verified atomic RPC
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              Idempotency-key protected
            </span>
          </div>
        </SpotlightCard>

        <div className="lg:col-span-6 grid grid-cols-2 gap-4">
          <SpotlightCard className="p-6 flex flex-col justify-between">
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{t("wal.earned")}</p>
            <div>
              <p className="text-3xl font-semibold text-emerald-500 tabular-nums">+{earned}</p>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>Swaps, grants & missions</p>
            </div>
          </SpotlightCard>
          <SpotlightCard className="p-6 flex flex-col justify-between">
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>{t("wal.spent")}</p>
            <div>
              <p className="text-3xl font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>-{spent}</p>
              <p className="mt-1 text-[11px]" style={{ color: "var(--text-muted)" }}>Mentor sessions & reviews</p>
            </div>
          </SpotlightCard>
        </div>
      </div>

      {/* Interactive Credit Flow Chart (#13) */}
      <CreditFlowChart ledger={ledger} />

      <CreditSplineChart ledger={ledger} />

      <CreditGoalPlanner currentBalance={balance} />

      {/* Ledger */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {t("wal.ledgerTitle")}
          </h2>
          <div
            className="flex items-center gap-1 rounded-full border p-0.5"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-input)",
            }}
          >
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                style={{
                  backgroundColor: filter === f ? "var(--bg-surface-elevated)" : "transparent",
                  color: filter === f ? "var(--text-primary)" : "var(--text-secondary)",
                }}
              >
                {f === "ALL" ? t("wal.all") : f === "IN" ? t("wal.in") : t("wal.out")}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y" style={{ borderColor: "var(--border-subtle)" }}>
          {visible.length === 0 ? (
            <p className="px-5 py-10 text-center text-xs" style={{ color: "var(--text-muted)" }}>
              No ledger entries match this filter yet.
            </p>
          ) : (
            visible.map((tx, idx) => {
              const positive = tx.amount > 0;
              return (
                <motion.div
                  key={tx.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(idx * 0.03, 0.2), ease: EASE_LUXURY }}
                  className="responsive-row flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[var(--bg-hover)] transition-colors"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: positive ? "rgba(16, 185, 129, 0.3)" : "var(--border-subtle)",
                        backgroundColor: positive ? "rgba(16, 185, 129, 0.1)" : "var(--bg-surface-elevated)",
                        color: positive ? "#10b981" : "var(--text-secondary)",
                      }}
                    >
                      {positive ? (
                        <ArrowDownLeft className="h-4 w-4" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                        {tx.counterparty}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        {tx.description}
                      </p>
                      <p className="mt-0.5 text-[10px] font-mono" style={{ color: "var(--text-muted)" }}>
                        key: {tx.idempotencyKey}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right pl-12 sm:pl-0">
                    <p
                      className="text-sm font-semibold tabular-nums"
                      style={{ color: positive ? "#10b981" : "var(--text-primary)" }}
                    >
                      {positive ? `+${tx.amount}` : tx.amount}
                    </p>
                    <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                      {tx.createdAt}
                    </p>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
      <CreditTipModal
        open={tipOpen}
        maxBalance={Math.max(0, balance)}
        onClose={() => setTipOpen(false)}
        onSuccess={loadLedger}
      />
    </AppShell>
  );
}
