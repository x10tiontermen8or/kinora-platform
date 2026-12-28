"use client";

import React, { useMemo } from "react";
import { CheckCircle2, Clock, Maximize2, Minimize2, Users } from "lucide-react";
import type { MissionTask } from "@kinora/types";

/** Mission completion strip, assignee load pills, and Zen focus toggle. */
export function MissionHealthStrip({
  tasks,
  zen,
  onToggleZen,
}: {
  tasks: MissionTask[];
  zen: boolean;
  onToggleZen: () => void;
}) {
  const summary = useMemo(() => {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "DONE").length;
    const review = tasks.filter((t) => t.status === "REVIEW").length;
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;

    const loads = new Map<string, number>();
    for (const task of tasks) {
      if (task.status === "DONE") continue;
      loads.set(task.assigneeName, (loads.get(task.assigneeName) ?? 0) + 1);
    }
    return {
      total,
      done,
      review,
      inProgress,
      pct,
      loads: Array.from(loads.entries()).slice(0, 4),
    };
  }, [tasks]);

  return (
    <div className="surface-card rounded-2xl p-4 mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-1 flex-col gap-2 min-w-0">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--text-primary)" }}>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
            {summary.pct}% complete ({summary.done}/{summary.total})
          </span>
          <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--text-secondary)" }}>
            <Clock className="h-3 w-3" style={{ color: "var(--accent)" }} />
            {summary.inProgress} active · {summary.review} in review
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${summary.pct}%`, backgroundColor: summary.pct === 100 ? "#10b981" : "var(--accent)" }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {summary.loads.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Users className="h-3 w-3" style={{ color: "var(--text-muted)" }} />
            {summary.loads.map(([name, count]) => (
              <span
                key={name}
                className="rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-surface-elevated)",
                  color: "var(--text-secondary)",
                }}
              >
                {name.split(" ")[0]}: {count}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onToggleZen}
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
          style={{
            backgroundColor: zen ? "var(--accent-soft)" : "var(--bg-surface)",
            borderColor: zen ? "var(--accent)" : "var(--border-subtle)",
            color: zen ? "var(--accent)" : "var(--text-primary)",
          }}
        >
          {zen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          {zen ? "Exit Zen" : "Zen mode"}
        </button>
      </div>
    </div>
  );
}
