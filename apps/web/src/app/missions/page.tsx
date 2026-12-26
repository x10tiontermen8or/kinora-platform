"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Mission, MissionTask, TaskStatus } from "@kinora/types";
import { ArrowRight, Calendar, Coins, Plus, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { INITIAL_MISSIONS } from "@/lib/mock-data";

const COLUMNS: Array<{ id: TaskStatus; label: string; dot: string }> = [
  { id: "TODO", label: "To do", dot: "bg-slate-400" },
  { id: "IN_PROGRESS", label: "In progress", dot: "bg-sky-400" },
  { id: "REVIEW", label: "Review", dot: "bg-violet-400" },
  { id: "DONE", label: "Done", dot: "bg-emerald-400" },
];

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "REVIEW",
  REVIEW: "DONE",
  DONE: "TODO",
};

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [activeId, setActiveId] = useState(INITIAL_MISSIONS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newProblem, setNewProblem] = useState("");

  const activeMission = missions.find((m) => m.id === activeId) ?? missions[0];
  const doneCount = activeMission.tasks.filter((t) => t.status === "DONE").length;
  const pct = Math.round((doneCount / Math.max(1, activeMission.tasks.length)) * 100);

  const cycleTask = (task: MissionTask) => {
    setMissions((prev) =>
      prev.map((m) => {
        if (m.id !== activeMission.id) return m;
        return {
          ...m,
          tasks: m.tasks.map((t) =>
            t.id === task.id ? { ...t, status: NEXT_STATUS[t.status] } : t,
          ),
        };
      }),
    );
  };

  const createMission = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 3) return;
    const created: Mission = {
      id: `mis-${Date.now()}`,
      title: newTitle.trim(),
      problemStatement: newProblem.trim() || "Collaborative build sprint with clear deliverables.",
      outcome: "Shared proof-of-work records for all contributors.",
      status: "OPEN",
      deadlineLabel: "Feb 14",
      requiredSkills: ["UI/UX Design", "Frontend Dev", "Backend APIs"],
      maxMembers: 4,
      creditPool: 160,
      members: [
        { name: "Gaurav", initials: "GS", role: "Creator", accent: "from-violet-500 to-sky-400" },
      ],
      tasks: [
        {
          id: `t-${Date.now()}-1`,
          missionId: `mis-${Date.now()}`,
          title: "Scope MVP deliverables & roles",
          assigneeName: "Gaurav",
          assigneeInitials: "GS",
          status: "TODO",
          dueLabel: "Next week",
          tags: ["Planning"],
        },
      ],
    };
    setMissions((prev) => [created, ...prev]);
    setActiveId(created.id);
    setNewTitle("");
    setNewProblem("");
    setModalOpen(false);
  };

  return (
    <AppShell
      eyebrow="Missions Workspace"
      title="Build together, ship proof."
      subtitle="Click any task card to advance it through the board and watch team progress animate live."
      action={
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#05070D] hover:bg-violet-100 transition-colors cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" /> New mission
        </button>
      }
    >
      {/* Mission switcher */}
      <div className="mb-6 flex flex-wrap gap-2">
        {missions.map((m) => {
          const active = m.id === activeMission.id;
          return (
            <button
              key={m.id}
              onClick={() => setActiveId(m.id)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer ${
                active
                  ? "border-violet-400/40 bg-violet-500/15 text-white"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              {m.title}
            </button>
          );
        })}
      </div>

      {/* Mission overview banner */}
      <SpotlightCard className="mb-8 p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-violet-300" /> Due {activeMission.deadlineLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-amber-300" /> {activeMission.creditPool} credit pool
              </span>
            </div>
            <h2 className="mt-2 text-xl font-semibold text-white">{activeMission.title}</h2>
            <p className="mt-1.5 text-sm text-slate-400">{activeMission.problemStatement}</p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
            <div className="flex -space-x-2">
              {activeMission.members.map((mem) => (
                <div
                  key={mem.name}
                  title={`${mem.name} · ${mem.role}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0B101D] bg-gradient-to-br ${mem.accent} text-[11px] font-semibold text-white`}
                >
                  {mem.initials}
                </div>
              ))}
            </div>
            <div className="w-48">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Progress</span>
                <span className="tabular-nums text-white font-medium">{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-400 to-emerald-400"
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: EASE_LUXURY }}
                />
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>

      {/* Animated Kanban */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = activeMission.tasks.filter((t) => t.status === col.id);
          return (
            <div
              key={col.id}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-3"
            >
              <div className="mb-3 flex items-center justify-between px-1.5">
                <div className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                  <span className="text-xs font-semibold text-slate-200">{col.label}</span>
                </div>
                <span className="text-[11px] text-slate-500 tabular-nums">{items.length}</span>
              </div>

              <div className="space-y-2.5 min-h-[120px]">
                <AnimatePresence mode="popLayout">
                  {items.map((task) => (
                    <motion.button
                      layout
                      key={task.id}
                      onClick={() => cycleTask(task)}
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ type: "spring", stiffness: 360, damping: 28 }}
                      className="group w-full rounded-xl border border-white/[0.08] bg-[#0D1322] p-3.5 text-left transition-colors hover:border-violet-400/35 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-slate-300">
                          {task.tags[0]}
                        </span>
                        <ArrowRight className="h-3 w-3 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-violet-300" />
                      </div>
                      <p className="text-xs font-medium leading-snug text-slate-100">
                        {task.title}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500">
                        <span>{task.assigneeName}</span>
                        <span>{task.dueLabel}</span>
                      </div>
                    </motion.button>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Mission Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={createMission}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              className="glass-panel w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Start a new mission</h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs text-slate-400">Mission title</label>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Build Campus Event App"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400/50"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400">Problem statement</label>
                  <textarea
                    rows={3}
                    value={newProblem}
                    onChange={(e) => setNewProblem(e.target.value)}
                    placeholder="What are you building and who do you need?"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white outline-none focus:border-violet-400/50 resize-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-[#05070D] hover:bg-violet-100 cursor-pointer"
              >
                Create mission
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
