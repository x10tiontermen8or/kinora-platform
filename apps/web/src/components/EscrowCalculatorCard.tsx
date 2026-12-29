"use client";

import React, { useState } from "react";
import { IndianRupee, ShieldCheck } from "lucide-react";
import { EscrowCheckoutModal } from "./EscrowCheckoutModal";

const PLATFORM_FEE_RATE = 0.05; // 5% (500 bps — matches /api/v1/payments/order)
const GST_ON_FEE_RATE = 0.18; // 18% GST on platform fee

/** Interactive INR paid-escrow milestone estimator (strictly separate from non-cash credits). */
export function EscrowCalculatorCard() {
  const [amount, setAmount] = useState(25000);

  const fee = Math.round(amount * PLATFORM_FEE_RATE);
  const gst = Math.round(fee * GST_ON_FEE_RATE);
  const clientTotal = amount + gst;
  const builderNet = amount - fee;

  const milestones = [
    { label: "Kickoff & spec", pct: 30, value: Math.round(amount * 0.3) },
    { label: "Core build", pct: 40, value: Math.round(amount * 0.4) },
    { label: "QA & handover", pct: 30, value: amount - Math.round(amount * 0.3) - Math.round(amount * 0.4) },
  ];

  const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

  return (
    <div className="surface-card rounded-2xl p-5 mb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <IndianRupee className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Paid Escrow Milestone Estimator
          </h3>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Optional INR milestone math (5% platform fee + 18% GST on fee) — never mixed with non-cash credits.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold" style={{ borderColor: "var(--border-subtle)", color: "#10b981" }}>
            <ShieldCheck className="h-3 w-3" /> Sandbox preview
          </span>
          <EscrowCheckoutModal defaultAmount={amount} />
        </div>
      </div>

      <label className="block space-y-1.5 text-xs">
        <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
          <span>Project scope budget</span>
          <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>{fmt(amount)}</span>
        </div>
        <input
          type="range"
          min={5000}
          max={250000}
          step={2500}
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full accent-[#FF6600]"
        />
      </label>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-xs">
        {[
          { label: "Platform fee (5%)", val: fmt(fee) },
          { label: "GST on fee (18%)", val: fmt(gst) },
          { label: "Client total", val: fmt(clientTotal) },
          { label: "Builder payout", val: fmt(builderNet), highlight: true },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border p-3"
            style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
          >
            <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{item.label}</p>
            <p
              className="text-sm font-semibold tabular-nums mt-0.5"
              style={{ color: item.highlight ? "#10b981" : "var(--text-primary)" }}
            >
              {item.val}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {milestones.map((m) => (
          <span
            key={m.label}
            className="rounded-full border px-2.5 py-1 text-[10px] font-medium tabular-nums"
            style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
          >
            {m.label} ({m.pct}%): <strong style={{ color: "var(--text-primary)" }}>{fmt(m.value)}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}
