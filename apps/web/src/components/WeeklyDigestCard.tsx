"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Share2, TrendingUp } from "lucide-react";
import { ShareModal } from "./ShareModal";

export function WeeklyDigestCard({
  username,
  swapsCompleted,
  creditsBalance,
  reliability,
}: {
  username: string;
  swapsCompleted: number;
  creditsBalance: number;
  reliability: number;
}) {
  const [shareOpen, setShareOpen] = useState(false);
  const [origin, setOrigin] = useState("https://kinora.app");
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const url = `${origin}/u/${username}`;

  return (
    <section className="surface-card rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p
            className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: "var(--accent-text)" }}
          >
            <Calendar className="h-3 w-3" /> Weekly Builder Digest
          </p>
          <h3 className="mt-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Your momentum snapshot
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setShareOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{
            borderColor: "var(--border-default)",
            color: "var(--text-primary)",
          }}
        >
          <Share2 className="h-3 w-3" /> Share
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {[
          { label: "Swaps", value: swapsCompleted },
          { label: "Credits", value: creditsBalance },
          { label: "Trust", value: `${reliability}%` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border p-3 text-center"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <p className="text-lg font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
              {stat.value}
            </p>
            <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-emerald-500">
        <TrendingUp className="h-3.5 w-3.5" /> Ready to share with mentors, peers, or recruiters.
      </p>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        url={url}
        title="Share your Weekly Builder Digest"
        subtitle="Show your verified swaps, credits, and reliability score."
        shareText={`My KINORA weekly snapshot: ${swapsCompleted} verified swaps · ${creditsBalance} credits · ${reliability}% reliability.`}
      />
    </section>
  );
}
