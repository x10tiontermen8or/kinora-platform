"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MissionTask, TaskStatus } from "@kinora/types";
import { ArrowRight, GripVertical } from "lucide-react";

const COLUMNS: Array<{ id: TaskStatus; label: string; dot: string }> = [
  { id: "TODO", label: "To do", dot: "bg-slate-400" },
  { id: "IN_PROGRESS", label: "In progress", dot: "bg-sky-400" },
  { id: "REVIEW", label: "Review", dot: "bg-violet-400" },
  { id: "DONE", label: "Done", dot: "bg-emerald-400" },
];

/**
 * #6 True Drag-and-Drop Kanban Board with native drag physics,
 * drop-zone theme aura (orange in Dark, purple in Light), and keyboard quick-move.
 */
export function DraggableKanban({
  tasks,
  columnLabel,
  onMoveTask,
  onCycleTask,
}: {
  tasks: MissionTask[];
  columnLabel: (id: TaskStatus) => string;
  onMoveTask: (task: MissionTask, targetStatus: TaskStatus) => void;
  onCycleTask: (task: MissionTask) => void;
}) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TaskStatus | null>(null);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {COLUMNS.map((col) => {
        const items = tasks.filter((tk) => tk.status === col.id);
        const isOver = overCol === col.id;
        return (
          <div
            key={col.id}
            onDragOver={(e) => {
              e.preventDefault();
              if (overCol !== col.id) setOverCol(col.id);
            }}
            onDragLeave={() => {
              if (overCol === col.id) setOverCol(null);
            }}
            onDrop={(e) => {
              e.preventDefault();
              setOverCol(null);
              const tid = e.dataTransfer.getData("text/plain") || draggingId;
              const task = tasks.find((tk) => tk.id === tid);
              if (task && task.status !== col.id) {
                onMoveTask(task, col.id);
              }
              setDraggingId(null);
            }}
            className="rounded-2xl border p-3 transition-all duration-200"
            style={{
              borderColor: isOver ? "var(--card-hover-border)" : "var(--border-subtle)",
              backgroundColor: isOver ? "var(--card-hover-glow)" : "var(--bg-surface)",
              boxShadow: isOver ? "var(--card-hover-shadow)" : "none",
            }}
          >
            <div className="mb-3 flex items-center justify-between px-1.5">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {columnLabel(col.id)}
                </span>
              </div>
              <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
                {items.length}
              </span>
            </div>

            <div className="space-y-2.5 min-h-[130px]">
              <AnimatePresence mode="popLayout">
                {items.map((task) => {
                  const isDragging = draggingId === task.id;
                  return (
                    <motion.div
                      layout
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggingId(task.id);
                        const dt = (e as unknown as React.DragEvent<HTMLDivElement>).dataTransfer;
                        if (dt) {
                          dt.setData("text/plain", task.id);
                          dt.effectAllowed = "move";
                        }
                      }}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setOverCol(null);
                      }}
                      onClick={() => onCycleTask(task)}
                      onKeyDown={(e) => {
                        const idx = COLUMNS.findIndex((c) => c.id === task.status);
                        if (e.key === "ArrowRight" && idx < COLUMNS.length - 1) {
                          e.preventDefault();
                          onMoveTask(task, COLUMNS[idx + 1].id);
                        } else if (e.key === "ArrowLeft" && idx > 0) {
                          e.preventDefault();
                          onMoveTask(task, COLUMNS[idx - 1].id);
                        } else if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onCycleTask(task);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-label={`${task.title} in ${columnLabel(col.id)}. Drag or press left/right arrow to move.`}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: isDragging ? 0.45 : 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="group cq-card w-full rounded-xl border p-3.5 text-left transition-colors hover:border-[var(--card-hover-border)] cursor-grab active:cursor-grabbing"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: "var(--bg-surface-elevated)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1">
                          <GripVertical className="h-3 w-3 opacity-40 group-hover:opacity-90" style={{ color: "var(--text-muted)" }} />
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                            style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-secondary)" }}
                          >
                            {task.tags[0]}
                          </span>
                        </span>
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" style={{ color: "var(--text-muted)" }} />
                      </div>
                      <p className="text-xs font-medium leading-snug" style={{ color: "var(--text-primary)" }}>
                        {task.title}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[10px]" style={{ color: "var(--text-muted)" }}>
                        <span>{task.assigneeName}</span>
                        <span>{task.dueLabel}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {items.length === 0 && (
                <div
                  className="flex h-20 items-center justify-center rounded-xl border border-dashed text-[10px]"
                  style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                >
                  Drop task here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
