"use client";

import React, { useState } from "react";
import { CheckCircle2, Copy, Loader2, Sparkles } from "lucide-react";

const MODES = [
  { id: "roadmap", label: "4-Week Roadmap" },
  { id: "pitch", label: "Swap Pitch" },
  { id: "agenda", label: "Session Agenda" },
  { id: "tasks", label: "Task Breakdown" },
] as const;

type Mode = (typeof MODES)[number]["id"];

/** Interactive SmartMatch Copilot calling /api/v1/copilot (Gemini live or deterministic fallback). */
export function SmartCopilotCard() {
  const [mode, setMode] = useState<Mode>("roadmap");
  const [topic, setTopic] = useState("ESP32 telemetry");
  const [partnerSkill, setPartnerSkill] = useState("UI/UX Design Systems");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ mode: string; items: string[]; note?: string } | null>(null);

  const generate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/v1/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, topic: topic.trim(), partnerSkill: partnerSkill.trim() || undefined }),
      });
      const json = (await res.json()) as { mode?: string; items?: string[]; note?: string };
      if (res.ok && Array.isArray(json.items)) {
        setResult({ mode: json.mode ?? "TEMPLATE_FALLBACK", items: json.items, note: json.note });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Sparkles className="h-4 w-4" style={{ color: "var(--accent)" }} />
            SmartMatch Blueprint Copilot
          </h2>
          <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
            Turn any swap idea into a 4-week roadmap, pitch, live agenda, or mission task list.
          </p>
        </div>
        {result && (
          <span className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold" style={{ borderColor: "var(--border-subtle)", color: result.mode === "GEMINI_LIVE" ? "#10b981" : "var(--text-secondary)" }}>
            {result.mode === "GEMINI_LIVE" ? "Gemini Live" : "Blueprint Engine"}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className="rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer transition-colors"
            style={{
              borderColor: mode === m.id ? "var(--accent)" : "var(--border-subtle)",
              backgroundColor: mode === m.id ? "var(--accent-soft)" : "var(--bg-surface)",
              color: mode === m.id ? "var(--accent)" : "var(--text-secondary)",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <form onSubmit={generate} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Your skill / project topic"
          className="sm:col-span-6 rounded-xl border px-3.5 py-2 text-xs outline-none"
          style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
        />
        <input
          value={partnerSkill}
          onChange={(e) => setPartnerSkill(e.target.value)}
          placeholder="Partner skill (optional)"
          className="sm:col-span-6 rounded-xl border px-3.5 py-2 text-xs outline-none"
          style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
        />
        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-12 inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white cursor-pointer disabled:opacity-60 hover:opacity-90"
          style={{ backgroundColor: "var(--accent)" }}
        >
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Generate Blueprint
        </button>
      </form>

      {result && (
        <div className="rounded-xl border p-4 space-y-2.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
          <ul className="space-y-2 text-xs" style={{ color: "var(--text-secondary)" }}>
            {result.items.map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-end border-t pt-2" style={{ borderColor: "var(--border-subtle)" }}>
            <button
              type="button"
              onClick={() => void navigator.clipboard?.writeText(result.items.join("\n"))}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
            >
              <Copy className="h-3 w-3" /> Copy blueprint
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
