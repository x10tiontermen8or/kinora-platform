"use client";

import React from "react";
import { motion } from "framer-motion";
import type { MissionTask } from "@kinora/types";
import { EASE_LUXURY } from "./MotionPrimitives";

const STATUS_POS: Record<string, { left: string; width: string; color: string }> = {
  TODO: { left: "4%", width: "26%", color: "#94a3b8" },
  IN_PROGRESS: { left: "24%", width: "36%", color: "#38bdf8" },
  REVIEW: { left: "52%", width: "30%", color: "var(--accent)" },
  DONE: { left: "70%", width: "28%", color: "#10b981" },
};

/** #3 Interactive Horizontal Timeline / Gantt View for Missions. */
export function MissionTimeline({
  tasks,
  onSelect,
}: {
  tasks: MissionTask[];
  onSelect: (t: MissionTask) => void;
}) {
  return (
    <div className="surface-card rounded-2xl p-5 overflow-x-auto">
      <div className="min-w-[540px] space-y-3">
        <div className="grid grid-cols-12 text-[10px] font-semibold uppercase tracking-wider pb-2 border-b" style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}>
          <span className="col-span-4">Task</span>
          <span className="col-span-2">Week 1</span>
          <span className="col-span-2">Week 2</span>
          <span className="col-span-2">Week 3</span>
          <span className="col-span-2">Week 4</span>
        </div>

        <div className="relative space-y-2.5">
          {/* Today marker line */}
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 top-0 left-[58%] w-px" style={{ backgroundColor: "var(--accent)", opacity: 0.55 }} />

          {tasks.map((task, idx) => {
            const bar = STATUS_POS[task.status] ?? STATUS_POS.TODO;
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => onSelect(task)}
                className="grid w-full grid-cols-12 items-center gap-2 rounded-xl py-2 px-1 text-left cursor-pointer hover:bg-[var(--bg-hover)] transition-colors"
              >
                <div className="col-span-4 min-w-0 pr-2">
                  <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    {task.title}
                  </p>
                  <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                    {task.assigneeName} · {task.dueLabel}
                  </p>
                </div>
                <div className="col-span-8 relative h-7 rounded-lg" style={{ backgroundColor: "var(--bg-surface-elevated)" }}>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_LUXURY }}
                    style={{
                      left: bar.left,
                      width: bar.width,
                      backgroundColor: bar.color,
                      transformOrigin: "left",
                    }}
                    className="absolute top-1 bottom-1 rounded-md flex items-center px-2 text-[10px] font-semibold text-white truncate"
                  >
                    {task.status.replace("_", " ")}
                  </motion.div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
