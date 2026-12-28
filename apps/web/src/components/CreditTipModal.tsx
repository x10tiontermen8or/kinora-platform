"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, Loader2, ShieldCheck, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

interface MemberOption {
  username: string;
  full_name: string;
}

export function CreditTipModal({
  open,
  maxBalance,
  onClose,
  onSuccess,
}: {
  open: boolean;
  maxBalance: number;
  onClose: () => void;
  onSuccess?: () => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [handle, setHandle] = useState("");
  const [amount, setAmount] = useState("15");
  const [reason, setReason] = useState("Thanks for the helpful session!");
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    setIdempotencyKey(`tip-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
    if (!supabase || !user) return;
    supabase
      .from("profiles")
      .select("username, full_name")
      .neq("id", user.id)
      .order("created_at")
      .limit(10)
      .then(({ data }) => {
        if (data && data.length > 0) {
          setMembers(data as MemberOption[]);
          setHandle((prev) => prev || `@${data[0].username}`);
        }
      });
  }, [open, supabase, user]);

  const numeric = Math.max(0, Math.floor(Number(amount) || 0));
  const invalid = !user || submitting || numeric < 1 || numeric > Math.min(500, maxBalance) || !handle.trim();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user) {
      setError("Sign in first to transfer real credits.");
      return;
    }
    if (invalid) return;
    setSubmitting(true);
    setError(null);
    const { data, error: rpcErr } = await supabase.rpc("transfer_credits_by_username", {
      p_recipient_username: handle.trim(),
      p_amount: numeric,
      p_idempotency_key: idempotencyKey,
      p_description: reason.trim() || "Credit tip",
    });
    setSubmitting(false);

    if (rpcErr) {
      setError(rpcErr.message);
      return;
    }

    const res = data as { receiverUsername?: string; amount?: number; senderBalance?: number } | null;
    toast(
      `Sent ${res?.amount ?? numeric} cr to @${res?.receiverUsername ?? handle.replace(/^@/, "")}!`,
      "success",
    );
    await refreshProfile();
    onSuccess?.();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-label="Send Credits / Tip"
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={KINORA_SPRING}
            className="surface-card w-full max-w-sm rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  <Coins className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  Send Credits / Tip
                </h3>
                <p className="text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  Available: {maxBalance} non-cash credits (max 500/tip)
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={onClose}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: "var(--text-secondary)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!user && (
              <p
                className="rounded-xl border px-3 py-2 text-[11px]"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-surface-elevated)",
                  color: "var(--text-secondary)",
                }}
              >
                Sign in to send credits via the live atomic Postgres ledger.
              </p>
            )}

            {members.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {members.slice(0, 4).map((m) => (
                  <button
                    key={m.username}
                    type="button"
                    onClick={() => setHandle(`@${m.username}`)}
                    className="rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer transition-colors"
                    style={{
                      borderColor:
                        handle.replace(/^@/, "").toLowerCase() === m.username.toLowerCase()
                          ? "var(--accent)"
                          : "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface-elevated)",
                      color: "var(--text-primary)",
                    }}
                  >
                    {m.full_name}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-3">
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@username"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                type="number"
                min={1}
                max={Math.max(1, Math.min(500, maxBalance))}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (credits)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none tabular-nums focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Note for ledger entry"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none focus:border-[var(--accent)]"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
            </div>

            {error && <p className="text-[11px] text-rose-500">{error}</p>}

            <p className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              Live atomic RPC · FOR UPDATE locked · key: {idempotencyKey.slice(0, 14)}
            </p>

            <button
              type="submit"
              disabled={invalid}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Send {numeric || 0} cr
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
