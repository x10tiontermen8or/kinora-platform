"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { HolographicProofCard } from "./HolographicProofCard";

/** Interactive live onboarding preview studio assembling Proof Pass + accent preview in real time. */
export function OnboardingStudio() {
  const [name, setName] = useState("Gaurav");
  const [handle, setHandle] = useState("builder");
  const [primarySkill, setPrimarySkill] = useState("ESP32 & IoT");

  return (
    <div className="surface-card rounded-3xl p-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center mt-6">
      <div className="lg:col-span-6 space-y-3">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--accent-text)" }}>
          <Sparkles className="h-3.5 w-3.5" /> Live Proof Card Studio
        </p>
        <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          Watch your builder pass assemble live.
        </h2>
        <div className="space-y-2.5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
            style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
          />
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ""))}
            placeholder="username"
            className="w-full rounded-xl border px-3.5 py-2 text-xs font-mono outline-none"
            style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
          />
          <input
            value={primarySkill}
            onChange={(e) => setPrimarySkill(e.target.value)}
            placeholder="Top skill you teach"
            className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
            style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
          />
        </div>
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          Hover/tilt the card to inspect holographic light reflection · Teaching: <strong>{primarySkill || "Your skill"}</strong>
        </p>
      </div>

      <div className="lg:col-span-6">
        <HolographicProofCard
          fullName={name || "KINORA Builder"}
          username={handle || "builder"}
          completedCount={1}
          reliability={100}
        />
      </div>
    </div>
  );
}
