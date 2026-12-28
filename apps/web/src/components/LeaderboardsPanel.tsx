"use client";

import React, { useState } from "react";
import { Trophy } from "lucide-react";

const CITIES = ["All", "Bengaluru", "Mumbai", "Delhi", "Kochi"] as const;

const LEADERS = [
  { rank: 1, name: "Ananya Verma", city: "Mumbai", swaps: 14, trust: 98, topSkill: "UI/UX Design" },
  { rank: 2, name: "Meera Nair", city: "Kochi", swaps: 12, trust: 97, topSkill: "Frontend Dev" },
  { rank: 3, name: "Gaurav Sharma", city: "Bengaluru", swaps: 11, trust: 96, topSkill: "Arduino & IoT" },
  { rank: 4, name: "Rohan Mehta", city: "Delhi", swaps: 9, trust: 95, topSkill: "Growth Marketing" },
  { rank: 5, name: "Kabir Rao", city: "Bengaluru", swaps: 8, trust: 94, topSkill: "3D CAD" },
];

export function LeaderboardsPanel() {
  const [city, setCity] = useState<(typeof CITIES)[number]>("All");
  const visible = LEADERS.filter((l) => city === "All" || l.city === city);

  return (
    <section className="surface-card rounded-2xl p-5 mt-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Trophy className="h-4 w-4 text-amber-500" />
          Weekly Rising Builders Leaderboard
        </h3>
        <div className="flex flex-wrap gap-1">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className="rounded-full border px-2.5 py-1 text-[10px] font-medium cursor-pointer"
              style={{
                borderColor: city === c ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: city === c ? "var(--accent)" : "transparent",
                color: city === c ? "#FFFFFF" : "var(--text-secondary)",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {visible.map((l, idx) => (
          <div
            key={l.name}
            className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                style={{
                  backgroundColor: idx === 0 ? "rgba(245,158,11,0.18)" : "var(--bg-hover)",
                  color: idx === 0 ? "#d97706" : "var(--text-secondary)",
                }}
              >
                {idx + 1}
              </span>
              <div className="min-w-0">
                <p className="font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                  {l.name}
                </p>
                <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>
                  {l.city} · {l.topSkill}
                </p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                {l.swaps} swaps
              </p>
              <p className="text-[10px] text-emerald-500 tabular-nums">{l.trust}% trust</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
