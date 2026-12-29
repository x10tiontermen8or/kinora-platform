"use client";

import React from "react";
import { Award, CheckCircle2, MapPin } from "lucide-react";

/** Asymmetric editorial magazine spread header for public proof portfolios. */
export function EditorialHeroSpread({
  fullName,
  username,
  bio,
  location,
  completedCount,
  reliability,
  verified,
}: {
  fullName: string;
  username: string;
  bio: string;
  location: string;
  completedCount: number;
  reliability: number;
  verified: boolean;
}) {
  return (
    <section
      className="surface-card rounded-3xl p-6 md:p-9 mb-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end"
      style={{
        background: "linear-gradient(125deg, var(--bg-surface) 0%, var(--bg-surface-elevated) 60%, var(--accent-soft) 100%)",
      }}
    >
      <div className="md:col-span-8 space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--accent-text)" }}>
          Editorial Proof Dossier · @{username}
        </p>
        <h2
          className="text-4xl md:text-5xl leading-[1.06] tracking-[-0.02em] italic font-normal"
          style={{ fontFamily: "var(--font-serif), Georgia, serif", color: "var(--text-primary)" }}
        >
          {fullName}
        </h2>
        <p className="max-w-xl text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {bio}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {location}</span>
          {verified && (
            <span className="inline-flex items-center gap-1 text-emerald-500 font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified Builder
            </span>
          )}
        </div>
      </div>

      <div className="md:col-span-4 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Swaps</p>
          <p className="text-3xl font-semibold tabular-nums mt-1" style={{ color: "var(--text-primary)" }}>{completedCount}</p>
        </div>
        <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}>
          <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>Reliability</p>
          <p className="inline-flex items-center gap-1 text-3xl font-semibold tabular-nums mt-1" style={{ color: "var(--accent)" }}>
            <Award className="h-5 w-5" /> {reliability}%
          </p>
        </div>
      </div>
    </section>
  );
}
