"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Users, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

const isUuid = (v: string) => /^[0-9a-f-]{36}$/i.test(v);

export function MissionApplyModal({
  open,
  missionId,
  missionTitle,
  onClose,
}: {
  open: boolean;
  missionId: string;
  missionTitle: string;
  onClose: () => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { toast } = useToast();
  const [role, setRole] = useState("Builder");
  const [pitch, setPitch] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (supabase && user && isUuid(missionId)) {
      setSubmitting(true);
      const { error } = await supabase.from("mission_members").insert({
        mission_id: missionId,
        user_id: user.id,
        role: role.trim() || "Builder",
        status: "ACTIVE",
      });
      setSubmitting(false);
      if (error) {
        toast(error.code === "23505" ? "You already joined this mission." : error.message, "info");
        onClose();
        return;
      }
    }
    toast(`Joined "${missionTitle}" as ${role}!`, "success");
    setPitch("");
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[88] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            onSubmit={handleApply}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={KINORA_SPRING}
            className="surface-card w-full max-w-md rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  <Users className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  Apply to join mission
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {missionTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: "var(--text-secondary)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label className="text-xs mb-1 block" style={{ color: "var(--text-secondary)" }}>
                Role you want to own
              </label>
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Frontend, UI/UX, Hardware, Content"
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <textarea
              rows={3}
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              placeholder="Briefly share what you can ship this week..."
              className="w-full rounded-xl border px-3 py-2 text-xs outline-none resize-none"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            />

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
              }}
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit application
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
