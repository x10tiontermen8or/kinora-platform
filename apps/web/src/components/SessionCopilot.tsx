"use client";

import React, { useState } from "react";
import { CheckSquare, Sparkles } from "lucide-react";

/**
 * #4 Notes-Only Session Copilot (Privacy-First)
 * Extracts structured action items & deliverables strictly from typed notes — never audio or video.
 */
export function SessionCopilot({
  notes,
  agendaDone,
  agendaTotal,
}: {
  notes: string;
  agendaDone: number;
  agendaTotal: number;
}) {
  const [summary, setSummary] = useState<string[] | null>(null);

  const generate = () => {
    const lines = notes
      .split(/\n+/)
      .map((l) => l.trim().replace(/^[-*•]\s*/, ""))
      .filter((l) => l.length > 4);

    const actions =
      lines.length > 0
        ? lines.slice(0, 5)
        : [
            "Confirm mutually agreed next swap time slot",
            "Attach GitHub PR or Figma link before marking deliverables Done",
            "Submit double-blind 5-axis review after completion",
          ];

    setSummary([
      `Checklist progress: ${agendaDone}/${agendaTotal} items completed.`,
      ...actions.map((a) => `Action: ${a}`),
    ]);
  };

  return (
    <div
      className="mt-3 rounded-xl border p-3.5 space-y-2.5"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface-elevated)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
          <Sparkles className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
          Notes-Only Copilot
        </span>
        <button
          type="button"
          onClick={generate}
          className="rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
          style={{
            backgroundColor: "var(--btn-primary-bg)",
            color: "var(--btn-primary-text)",
          }}
        >
          Extract action items
        </button>
      </div>
      {summary ? (
        <ul className="space-y-1.5 text-[11px]" style={{ color: "var(--text-secondary)" }}>
          {summary.map((s) => (
            <li key={s} className="flex items-start gap-1.5">
              <CheckSquare className="h-3.5 w-3.5 shrink-0 mt-0.5 text-emerald-500" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
          Reads only your typed notes above (never audio or video) to draft crisp next steps.
        </p>
      )}
    </div>
  );
}
