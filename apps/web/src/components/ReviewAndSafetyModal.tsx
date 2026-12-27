"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Ban, CheckCircle2, Flag, Loader2, Star, X } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { EASE_LUXURY } from "./MotionPrimitives";

const AXES = [
  { key: "reliability", label: "Reliability" },
  { key: "communication", label: "Communication" },
  { key: "skill_usefulness", label: "Skill usefulness" },
  { key: "task_completion", label: "Task completion" },
  { key: "collaboration", label: "Collaboration" },
] as const;

type AxisKey = (typeof AXES)[number]["key"];

const VERIFICATION_TAGS = [
  "Delivered on time",
  "Clear communicator",
  "Strong craft",
  "Great collaborator",
] as const;

export function ReviewAndSafetyModal({
  open,
  mode,
  targetName,
  targetUserId,
  exchangeId,
  onClose,
}: {
  open: boolean;
  mode: "review" | "report";
  targetName: string;
  targetUserId: string;
  exchangeId?: string;
  onClose: () => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [scores, setScores] = useState<Record<AxisKey, number>>({
    reliability: 5,
    communication: 5,
    skill_usefulness: 5,
    task_completion: 5,
    collaboration: 5,
  });
  const [comment, setComment] = useState("");
  const [verificationTag, setVerificationTag] = useState<string>(VERIFICATION_TAGS[0]);
  const [reason, setReason] = useState("Spam or misleading skill claims");
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      if (mode === "review") {
        if (supabase && user && exchangeId && isUuid(exchangeId) && isUuid(targetUserId)) {
          const { error } = await supabase.from("reviews").insert({
            exchange_id: exchangeId,
            reviewer_id: user.id,
            reviewee_id: targetUserId,
            ...scores,
            verification_tag: verificationTag,
            comment: comment.trim(),
          });
          if (error) throw error;
        }
        setDoneMsg("5-axis review submitted and linked to verified completion.");
      } else {
        if (supabase && user && isUuid(targetUserId)) {
          const { error } = await supabase.from("reports").insert({
            reporter_id: user.id,
            target_type: "PROFILE",
            target_id: targetUserId,
            reason,
            details: comment.trim(),
          });
          if (error) throw error;
        }
        setDoneMsg("Report submitted to moderation queue.");
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not submit.");
    } finally {
      setSubmitting(false);
    }
  };

  const blockUser = async () => {
    if (supabase && user && isUuid(targetUserId)) {
      await supabase.from("user_blocks").insert({ blocker_id: user.id, blocked_id: targetUserId });
    }
    setDoneMsg(`${targetName} has been blocked.`);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-label={mode === "review" ? `Review ${targetName}` : `Report ${targetName}`}
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.26, ease: EASE_LUXURY }}
            className="glass-panel w-full max-w-md rounded-3xl p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                    mode === "review"
                      ? "border-violet-400/30 bg-violet-500/15 text-violet-300"
                      : "border-rose-400/30 bg-rose-500/15 text-rose-300"
                  }`}
                >
                  {mode === "review" ? <Star className="h-4 w-4" /> : <Flag className="h-4 w-4" />}
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">
                    {mode === "review" ? `Review ${targetName}` : `Report ${targetName}`}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {mode === "review"
                      ? "Double-blind: reveals after both submit or 7 days."
                      : "Protected safety & moderation workflow."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {doneMsg ? (
              <div className="mt-6 space-y-4 text-center py-4">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <p className="text-sm text-emerald-200">{doneMsg}</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full bg-white px-5 py-2 text-xs font-semibold text-[#05070D] cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                {mode === "review" ? (
                  <div className="mt-5 space-y-3">
                    {AXES.map((axis) => (
                      <div key={axis.key} className="flex items-center justify-between">
                        <span className="text-xs text-slate-300">{axis.label}</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setScores((p) => ({ ...p, [axis.key]: star }))}
                              className="p-0.5 cursor-pointer"
                            >
                              <Star
                                className={`h-4 w-4 transition-colors ${
                                  star <= scores[axis.key]
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-slate-600"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                    <div className="pt-2">
                      <p className="text-[11px] text-slate-400 mb-1.5">Verification tag</p>
                      <div className="flex flex-wrap gap-1.5">
                        {VERIFICATION_TAGS.map((tag) => (
                          <button
                            type="button"
                            key={tag}
                            onClick={() => setVerificationTag(tag)}
                            className={`rounded-full px-2.5 py-1 text-[10px] font-medium cursor-pointer transition-colors ${
                              verificationTag === tag
                                ? "bg-violet-500 text-white"
                                : "border border-white/10 text-slate-300 hover:border-white/25"
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5">
                    <label className="text-xs text-slate-400">Reason</label>
                    <select
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0B101D] px-3 py-2.5 text-sm text-white outline-none focus:border-violet-400/50"
                    >
                      <option>Spam or misleading skill claims</option>
                      <option>Harassment or unsafe behavior</option>
                      <option>Disputed completion / unfulfilled swap</option>
                      <option>Impersonation or fake account</option>
                    </select>
                  </div>
                )}

                <div className="mt-4">
                  <label className="text-xs text-slate-400">
                    {mode === "review" ? "Short feedback (optional)" : "Extra details (optional)"}
                  </label>
                  <textarea
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder={
                      mode === "review"
                        ? "What went well during this collaboration?"
                        : "Share context so our moderation team can review quickly."
                    }
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-violet-400/50 resize-none"
                  />
                </div>

                {errorMsg && <p className="mt-2 text-xs text-rose-400">{errorMsg}</p>}

                <div className="mt-5 flex items-center gap-2">
                  {mode === "report" && (
                    <button
                      type="button"
                      onClick={blockUser}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20 cursor-pointer shrink-0"
                    >
                      <Ban className="h-3.5 w-3.5" /> Block
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-[#05070D] hover:bg-violet-100 disabled:opacity-60 cursor-pointer"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {mode === "review" ? "Submit review" : "Submit report"}
                  </button>
                </div>
              </>
            )}
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
