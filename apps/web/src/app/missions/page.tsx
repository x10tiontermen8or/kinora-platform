"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Mission, MissionTask, TaskStatus } from "@kinora/types";
import { ArrowRight, Calendar, CheckCircle2, Coins, Database, Loader2, Plus, Search, Sparkles, X } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { DraggableKanban } from "@/components/DraggableKanban";
import { useI18n } from "@/components/I18nProvider";
import { InlineEdit } from "@/components/InlineEdit";
import { MissionHealthStrip } from "@/components/MissionHealthStrip";
import { MissionTimeline } from "@/components/MissionTimeline";
import { ParallaxStage3D } from "@/components/ParallaxStage3D";
import { FileUploader } from "@/components/FileUploader";
import { fireConfetti } from "@/lib/confetti";
import { EASE_LUXURY, SpotlightCard } from "@/components/MotionPrimitives";
import { SplitAgreementCard } from "@/components/SplitAgreementCard";
import { useToast } from "@/components/ToastProvider";
import { INITIAL_MISSIONS } from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";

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

const isUuid = (val: string) => /^[0-9a-f-]{36}$/i.test(val);

export default function MissionsPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, openAuth } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [missions, setMissions] = useState<Mission[]>(INITIAL_MISSIONS);
  const [activeId, setActiveId] = useState(INITIAL_MISSIONS[0].id);
  const [liveCount, setLiveCount] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newProblem, setNewProblem] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [proofTask, setProofTask] = useState<MissionTask | null>(null);
  const [proofUrl, setProofUrl] = useState("");
  const [proofKind, setProofKind] = useState<"PR" | "URL" | "FIGMA" | "VIDEO" | "FILE">("URL");
  const [verifyingProof, setVerifyingProof] = useState(false);
  const [verifiedInfo, setVerifiedInfo] = useState<{
    verified: boolean;
    provider: string;
    summary: string;
    title?: string;
    status?: string;
  } | null>(null);
  const [missionQuery, setMissionQuery] = useState("");
  const [boardView, setBoardView] = useState<"kanban" | "timeline">("kanban");

  const runAutoVerify = async () => {
    const trimmed = proofUrl.trim();
    if (!trimmed) {
      toast("Paste a GitHub PR, repo, or Figma link first.", "info");
      return;
    }
    setVerifyingProof(true);
    setVerifiedInfo(null);
    try {
      const res = await fetch("/api/v1/proof/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();
      setVerifiedInfo(data);
      if (data.provider === "GITHUB_PR") setProofKind("PR");
      else if (data.provider === "FIGMA") setProofKind("FIGMA");

      if (data.verified) {
        toast(data.summary ?? "Proof verified!", "success");
        if (supabase && user) {
          await supabase.from("proof_verifications").insert({
            user_id: user.id,
            mission_task_id: proofTask && isUuid(proofTask.id) ? proofTask.id : null,
            provider: data.provider,
            artifact_url: trimmed,
            verified_title: data.title ?? null,
            verified_status: data.status ?? "VERIFIED",
            metadata: data,
          });
        }
      } else {
        toast(data.summary ?? data.error ?? "Saved as unverified link.", "info");
      }
    } catch {
      toast("Could not reach verification API.", "error");
    } finally {
      setVerifyingProof(false);
    }
  };

  const loadLiveMissions = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase
      .from("missions")
      .select("id, title, problem_statement, expected_outcome, required_skills, max_members, credit_pool, status, deadline, mission_tasks(id, title, status, deadline)")
      .order("created_at", { ascending: false });

    if (data && data.length > 0) {
      const mapped: Mission[] = (data as Array<{
        id: string;
        title: string;
        problem_statement: string;
        expected_outcome: string | null;
        required_skills: string[];
        max_members: number;
        credit_pool: number;
        status: Mission["status"];
        deadline: string | null;
        mission_tasks: Array<{ id: string; title: string; status: TaskStatus; deadline: string | null }>;
      }>).map((m) => ({
        id: m.id,
        title: m.title,
        problemStatement: m.problem_statement,
        outcome: m.expected_outcome ?? "Shared proof of work for all contributors.",
        status: m.status,
        deadlineLabel: m.deadline
          ? new Date(m.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })
          : "Flexible",
        requiredSkills: m.required_skills ?? [],
        maxMembers: m.max_members,
        creditPool: Number(m.credit_pool),
        members: [
          {
            name: profile?.full_name || "Creator",
            initials: (profile?.full_name || "CR").slice(0, 2).toUpperCase(),
            role: "Creator",
            accent: "from-violet-500 to-sky-400",
          },
        ],
        tasks: (m.mission_tasks ?? []).map((t) => ({
          id: t.id,
          missionId: m.id,
          title: t.title,
          assigneeName: "Team",
          assigneeInitials: "TM",
          status: t.status,
          dueLabel: t.deadline
            ? new Date(t.deadline).toLocaleDateString("en-US", { month: "short", day: "numeric" })
            : "Open",
          tags: ["Live"],
        })),
      }));
      setLiveCount(mapped.length);
      setMissions([...mapped, ...INITIAL_MISSIONS]);
      setActiveId((prev) => (isUuid(prev) ? prev : mapped[0].id));
    } else {
      setLiveCount(0);
    }
  }, [supabase, profile?.full_name]);

  useEffect(() => {
    loadLiveMissions();
  }, [loadLiveMissions]);

  const activeMission = missions.find((m) => m.id === activeId) ?? missions[0];
  const doneCount = activeMission.tasks.filter((t) => t.status === "DONE").length;
  const pct = Math.round((doneCount / Math.max(1, activeMission.tasks.length)) * 100);

  const moveTask = async (task: MissionTask, targetStatus: TaskStatus, skipUndo = false) => {
    const prevStatus = task.status;
    if (targetStatus === prevStatus) return;
    if (targetStatus === "DONE") {
      setProofTask(task);
      setProofUrl(task.deliverableUrl ?? "");
      return;
    }
    setMissions((prev) =>
      prev.map((m) =>
        m.id !== activeMission.id
          ? m
          : {
              ...m,
              tasks: m.tasks.map((tk) => (tk.id === task.id ? { ...tk, status: targetStatus } : tk)),
            },
      ),
    );
    if (isUuid(task.id) && supabase && user) {
      await supabase.from("mission_tasks").update({ status: targetStatus }).eq("id", task.id);
    }
    if (!skipUndo) {
      toast(`Moved "${task.title}" → ${targetStatus.replace("_", " ")}`, "info", {
        actionLabel: "Undo",
        onAction: () => void moveTask({ ...task, status: targetStatus }, prevStatus, true),
      });
    }
  };

  const cycleTask = async (task: MissionTask) => {
    await moveTask(task, NEXT_STATUS[task.status]);
  };

  const renameActiveMission = async (nextTitle: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === activeMission.id ? { ...m, title: nextTitle } : m)),
    );
    if (isUuid(activeMission.id) && supabase && user) {
      const { error } = await supabase
        .from("missions")
        .update({ title: nextTitle })
        .eq("id", activeMission.id);
      if (error) {
        toast(`Could not rename mission: ${error.message}`, "error");
        return;
      }
    }
    toast("Mission title updated!", "success");
  };

  const confirmProofDone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proofTask) return;
    const url = proofUrl.trim() || undefined;
    setMissions((prev) =>
      prev.map((m) =>
        m.id !== activeMission.id
          ? m
          : {
              ...m,
              tasks: m.tasks.map((t) =>
                t.id === proofTask.id ? { ...t, status: "DONE", deliverableUrl: url } : t,
              ),
            },
      ),
    );
    if (isUuid(proofTask.id) && supabase && user) {
      await supabase
        .from("mission_tasks")
        .update({ status: "DONE", proof_artifact_url: url ?? null, proof_kind: url ? proofKind : null })
        .eq("id", proofTask.id);
    }
    setProofTask(null);
    setProofUrl("");
    fireConfetti();
    toast("Task marked Done with proof attached!", "success");
  };

  const addQuickTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    if (isUuid(activeMission.id) && supabase && user) {
      const { data, error } = await supabase
        .from("mission_tasks")
        .insert({
          mission_id: activeMission.id,
          assignee_id: user.id,
          title: newTaskTitle.trim(),
          status: "TODO",
        })
        .select("id, title, status")
        .single();
      if (!error && data) {
        setNewTaskTitle("");
        await loadLiveMissions();
      } else if (error) {
        setErrorMsg(error.message);
      }
      return;
    }

    const demoTask: MissionTask = {
      id: `t-${Date.now()}`,
      missionId: activeMission.id,
      title: newTaskTitle.trim(),
      assigneeName: "You",
      assigneeInitials: "GS",
      status: "TODO",
      dueLabel: "Soon",
      tags: ["New"],
    };
    setMissions((prev) =>
      prev.map((m) => (m.id === activeMission.id ? { ...m, tasks: [...m.tasks, demoTask] } : m)),
    );
    setNewTaskTitle("");
  };

  const createMission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newTitle.trim().length < 3) return;
    setErrorMsg(null);

    if (supabase && user) {
      setCreating(true);
      const { data: created, error } = await supabase
        .from("missions")
        .insert({
          creator_id: user.id,
          title: newTitle.trim(),
          problem_statement: newProblem.trim() || "Collaborative build sprint with clear deliverables.",
          expected_outcome: "Shared proof-of-work records for all contributors.",
          required_skills: ["UI/UX Design", "Frontend Dev", "Backend APIs"],
          max_members: 4,
          credit_pool: 160,
          status: "OPEN",
          visibility: "PUBLIC",
        })
        .select("id")
        .single();

      if (error || !created) {
        setCreating(false);
        setErrorMsg(error?.message ?? "Could not create mission.");
        return;
      }

      await supabase.from("mission_tasks").insert({
        mission_id: created.id,
        assignee_id: user.id,
        title: "Scope MVP deliverables & team roles",
        status: "TODO",
      });

      setCreating(false);
      setNewTitle("");
      setNewProblem("");
      setModalOpen(false);
      await loadLiveMissions();
      setActiveId(created.id);
      return;
    }

    // Signed-out preview mode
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
      eyebrow={t("miss.eyebrow")}
      title={t("miss.title")}
      subtitle={t("miss.subtitle")}
      action={
        <div className="flex items-center gap-2">
          {liveCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-500">
              <Database className="h-3.5 w-3.5" /> {liveCount} live
            </span>
          )}
          <button
            onClick={() => (user ? setModalOpen(true) : openAuth("signin"))}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
            style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
          >
            <Plus className="h-3.5 w-3.5" /> {user ? t("miss.newMission") : t("miss.signInCreate")}
          </button>
        </div>
      }
    >
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-rose-400/25 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {errorMsg}
        </div>
      )}

      <ParallaxStage3D
        title="Collaborative Mission Control"
        subtitle="Move your cursor across this depth stage — ship tasks from To Do to Verified Done with auto-checked proof."
        chips={["Kanban Flow", "Timeline View", "GitHub Verify", "Credit Splits"]}
      />
      {/* Mission switcher + search */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {missions
            .filter((m) => {
              const q = missionQuery.trim().toLowerCase();
              return (
                !q ||
                m.title.toLowerCase().includes(q) ||
                m.requiredSkills.some((s) => s.toLowerCase().includes(q))
              );
            })
            .map((m) => {
              const active = m.id === activeMission.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveId(m.id)}
                  className="rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer"
                  style={{
                    borderColor: active ? "var(--accent)" : "var(--border-default)",
                    backgroundColor: active ? "var(--bg-surface-elevated)" : "var(--bg-surface)",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {isUuid(m.id) ? "● " : ""}
                  {m.title}
                </button>
              );
            })}
        </div>
        <div className="relative w-full sm:w-56">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            value={missionQuery}
            onChange={(e) => setMissionQuery(e.target.value)}
            placeholder={t("miss.filterPh")}
            className="w-full rounded-full border py-1.5 pl-9 pr-3 text-xs outline-none focus:border-[var(--accent)]"
            style={{
              borderColor: "var(--border-default)",
              backgroundColor: "var(--bg-input)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>

      {/* Mission overview banner */}
      {!zenMode && (
      <SpotlightCard className="mb-6 p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs" style={{ color: "var(--text-secondary)" }}>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} /> {t("miss.due")} {activeMission.deadlineLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <Coins className="h-3.5 w-3.5 text-amber-500" /> {activeMission.creditPool} {t("miss.creditPool")}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-semibold">
              <InlineEdit
                value={activeMission.title}
                onSave={renameActiveMission}
                ariaLabel="Edit mission title"
                disabled={isUuid(activeMission.id) && !user}
              />
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: "var(--text-secondary)" }}>{activeMission.problemStatement}</p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end shrink-0">
            <div className="flex -space-x-2">
              {activeMission.members.map((mem) => (
                <div
                  key={mem.name}
                  title={`${mem.name} · ${mem.role}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full border-2 bg-gradient-to-br ${mem.accent} text-[11px] font-semibold text-white`}
                  style={{ borderColor: "var(--bg-surface)" }}
                >
                  {mem.initials}
                </div>
              ))}
            </div>
            <div className="w-48">
              <div className="flex justify-between text-[11px] mb-1" style={{ color: "var(--text-secondary)" }}>
                <span>{t("miss.progress")}</span>
                <span className="tabular-nums font-semibold" style={{ color: "var(--text-primary)" }}>{pct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--ring-track)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, ease: EASE_LUXURY }}
                />
              </div>
            </div>
          </div>
        </div>
      </SpotlightCard>
      )}

      <MissionHealthStrip
        tasks={activeMission.tasks}
        zen={zenMode}
        onToggleZen={() => setZenMode((z) => !z)}
      />

      {/* Quick task adder */}
      <form onSubmit={addQuickTask} className="mb-6 flex gap-2 max-w-md">
        <input
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder={t("miss.addTaskPh")}
          className="flex-1 rounded-full border px-4 py-2 text-xs outline-none focus:border-[var(--accent)]"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-primary)",
          }}
        />
        <button
          type="submit"
          className="rounded-full border px-4 py-2 text-xs font-medium hover:bg-[var(--bg-hover)] cursor-pointer"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-surface)",
            color: "var(--text-primary)",
          }}
        >
          {t("miss.addTask")}
        </button>
      </form>

      {/* View toggle: Kanban vs Timeline / Gantt (#3) */}
      <div className="mb-4 inline-flex rounded-full border p-0.5 gap-0.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}>
        {(["kanban", "timeline"] as const).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setBoardView(v)}
            className="rounded-full px-3.5 py-1 text-[11px] font-semibold capitalize cursor-pointer"
            style={{
              backgroundColor: boardView === v ? "var(--bg-surface-elevated)" : "transparent",
              color: boardView === v ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            {v === "kanban" ? "Kanban Board" : "Timeline / Gantt"}
          </button>
        ))}
      </div>

      {/* True Drag-and-Drop Kanban (#6) with Undo Toasts (#7) OR Timeline (#3) */}
      {boardView === "timeline" ? (
        <MissionTimeline tasks={activeMission.tasks} onSelect={(task) => void cycleTask(task)} />
      ) : (
        <DraggableKanban
          tasks={activeMission.tasks}
          columnLabel={(id) =>
            id === "TODO"
              ? t("miss.colTodo")
              : id === "IN_PROGRESS"
                ? t("miss.colProgress")
                : id === "REVIEW"
                  ? t("miss.colReview")
                  : t("miss.colDone")
          }
          onMoveTask={(task, target) => void moveTask(task, target)}
          onCycleTask={(task) => void cycleTask(task)}
        />
      )}

      {/* Contribution Split Agreement */}
      <div className="mt-8">
        <SplitAgreementCard
          key={activeMission.id}
          members={activeMission.members}
          creditPool={activeMission.creditPool}
        />
      </div>

      {/* Deliverable proof prompt before marking Done */}
      <AnimatePresence>
        {proofTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProofTask(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={confirmProofDone}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              className="surface-card w-full max-w-md rounded-3xl p-6"
            >
              <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                Attach proof of work
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                Marking <strong>{proofTask.title}</strong> as Done adds it to your proof portfolio.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(["URL", "PR", "FIGMA", "VIDEO", "FILE"] as const).map((k) => (
                  <button
                    type="button"
                    key={k}
                    onClick={() => setProofKind(k)}
                    className="rounded-full px-3 py-1 text-[10px] font-semibold cursor-pointer border"
                    style={{
                      backgroundColor: proofKind === k ? "var(--accent)" : "var(--bg-surface-elevated)",
                      color: proofKind === k ? "#FFFFFF" : "var(--text-secondary)",
                      borderColor: proofKind === k ? "var(--accent)" : "var(--border-subtle)",
                    }}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={proofUrl}
                  onChange={(e) => {
                    setProofUrl(e.target.value);
                    setVerifiedInfo(null);
                  }}
                  placeholder="https://github.com/... or Figma / demo link"
                  className="flex-1 min-w-0 rounded-xl border px-3.5 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: "var(--bg-input)",
                    borderColor: "var(--border-default)",
                    color: "var(--text-primary)",
                  }}
                />
                <button
                  type="button"
                  onClick={runAutoVerify}
                  disabled={verifyingProof}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold cursor-pointer disabled:opacity-60 hover:bg-[var(--bg-hover)]"
                  style={{
                    borderColor: "var(--accent)",
                    color: "var(--accent-text)",
                    backgroundColor: "var(--bg-surface-elevated)",
                  }}
                >
                  {verifyingProof ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Verify
                </button>
              </div>
              {verifiedInfo && (
                <div
                  className="mt-2.5 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11px]"
                  style={{
                    borderColor: verifiedInfo.verified ? "rgba(16, 185, 129, 0.35)" : "var(--border-subtle)",
                    backgroundColor: verifiedInfo.verified ? "rgba(16, 185, 129, 0.08)" : "var(--bg-surface-elevated)",
                    color: verifiedInfo.verified ? "#10b981" : "var(--text-secondary)",
                  }}
                >
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{verifiedInfo.summary}</span>
                </div>
              )}
              <div className="mt-3">
                <FileUploader
                  bucket="deliverables"
                  label="Or upload artifact (PDF / Image / MP4)"
                  accept="image/png,image/jpeg,image/webp,application/pdf,video/mp4"
                  maxSizeMb={20}
                  onUploaded={(url) => setProofUrl(url)}
                />
              </div>
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProofTask(null)}
                  className="rounded-full border px-4 py-2 text-xs font-medium cursor-pointer"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-secondary)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                >
                  Mark Done
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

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
              className="surface-card w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>Start a new mission</h3>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full p-1.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Mission title</label>
                  <input
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Build Campus Event App"
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-input)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
                <div>
                  <label className="text-xs" style={{ color: "var(--text-secondary)" }}>Problem statement</label>
                  <textarea
                    rows={3}
                    value={newProblem}
                    onChange={(e) => setNewProblem(e.target.value)}
                    placeholder="What are you building and who do you need?"
                    className="mt-1 w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent)] resize-none"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-input)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creating}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
              >
                {creating && <Loader2 className="h-4 w-4 animate-spin" />}
                Create mission
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
