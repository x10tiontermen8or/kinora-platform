"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Clock, Gift } from "lucide-react";
import { useAuth } from "./AuthProvider";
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
  const { user } = useAuth();
  const [rows, setRows] = useState<RefRow[]>([]);

  useEffect(() => {
    if (!supabase || !user) return;
    supabase
      .from("referrals")
      .select("id, referral_code, reward_granted, invitee_id, created_at")
      .eq("inviter_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setRows(data as RefRow[]);
      });
  }, [supabase, user]);

  const unlocked = rows.filter((r) => r.reward_granted).length;
  const pending = rows.length - unlocked;

  return (
    <section className="surface-card rounded-2xl p-5 mt-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Gift className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Referral Reward Tracker
        </h3>
        <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          {unlocked} unlocked · {pending} pending
        </span>
      </div>

      {rows.length === 0 ? (
        <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Share your invite link using <strong>Invite (+25 cr)</strong> above. Rewards unlock automatically once a friend completes their first verified swap.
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
