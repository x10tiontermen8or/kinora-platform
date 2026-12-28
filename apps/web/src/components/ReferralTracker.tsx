"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Copy, Gift, Loader2 } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface RefRow {
  id: string;
  referral_code: string;
  reward_granted: boolean;
  invitee_id: string | null;
  created_at: string;
}

export function ReferralTracker() {
  const supabase = useMemo(() => createClient(), []);
  const { user, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [rows, setRows] = useState<RefRow[]>([]);
  const [myCode, setMyCode] = useState<string | null>(null);
  const [claimCode, setClaimCode] = useState("");
  const [claiming, setClaiming] = useState(false);

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const [{ data: list }, { data: code }] = await Promise.all([
      supabase
        .from("referrals")
        .select("id, referral_code, reward_granted, invitee_id, created_at")
        .eq("inviter_id", user.id)
        .order("created_at", { ascending: false }),
      supabase.rpc("get_or_create_my_referral_code"),
    ]);
    if (list) setRows(list as RefRow[]);
    if (typeof code === "string") setMyCode(code);
  }, [supabase, user]);

  useEffect(() => {
    void load();
    try {
      const saved = localStorage.getItem("kinora-ref-code");
      if (saved) setClaimCode(saved);
    } catch {
      // Ignore storage error
    }
  }, [load]);

  const unlocked = rows.filter((r) => r.reward_granted).length;
  const pending = rows.length - unlocked;

  const copyCode = async () => {
    if (!myCode) return;
    const url = `${window.location.origin}/?ref=${myCode}`;
    try {
      await navigator.clipboard.writeText(url);
      toast(`Copied invite link (${myCode})!`, "success");
    } catch {
      toast(`Share code: ${myCode}`, "info");
    }
  };

  const claimBonus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !user || !claimCode.trim()) return;
    setClaiming(true);
    const { data, error } = await supabase.rpc("claim_referral_bonus", {
      p_referral_code: claimCode.trim(),
    });
    setClaiming(false);
    if (error) {
      toast(error.message, "error");
      return;
    }
    const res = data as { alreadyGranted?: boolean; bonusCredits?: number } | null;
    if (res?.alreadyGranted) {
      toast("That referral reward was already unlocked.", "info");
    } else {
      toast(`+${res?.bonusCredits ?? 25} cr referral bonus credited to both wallets!`, "success");
      await refreshProfile();
      await load();
    }
  };

  return (
    <section className="surface-card rounded-2xl p-5 mt-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Gift className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Referral Reward Tracker
        </h3>
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {unlocked} unlocked · {pending} pending
        </span>
      </div>

      {myCode && (
        <div
          className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
          style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-surface-elevated)" }}
        >
          <div>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
              Your live invite code
            </p>
            <p className="font-mono font-semibold mt-0.5" style={{ color: "var(--text-primary)" }}>
              {myCode}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void copyCode()}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <Copy className="h-3 w-3" /> Copy link
          </button>
        </div>
      )}

      {user && (
        <form onSubmit={claimBonus} className="flex items-center gap-2">
          <input
            value={claimCode}
            onChange={(e) => setClaimCode(e.target.value)}
            placeholder="Have a friend's code? (e.g. KIN-58D16C)"
            className="flex-1 rounded-xl border px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
            style={{
              borderColor: "var(--border-default)",
              backgroundColor: "var(--bg-input)",
              color: "var(--text-primary)",
            }}
          />
          <button
            type="submit"
            disabled={claiming || !claimCode.trim()}
            className="inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
            style={{ borderColor: "var(--accent)", color: "var(--accent-text)" }}
          >
            {claiming && <Loader2 className="h-3 w-3 animate-spin" />}
            Claim +25 cr
          </button>
        </form>
      )}

      {rows.length === 0 ? (
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Rewards unlock automatically in the immutable credit ledger once a referred friend completes their first verified swap.
        </p>
      ) : (
        <div className="space-y-2">
          {rows.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <span className="font-mono" style={{ color: "var(--text-primary)" }}>
                {r.referral_code}
              </span>
              {r.reward_granted ? (
                <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" /> +25 cr unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                  <Clock className="h-3.5 w-3.5" /> Pending first swap
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
