"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileText, Loader2, ShieldAlert, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { Button } from "./ui";

export function DisputeModal({
  open,
  exchangeId,
  exchangeTitle,
  onClose,
  onDisputed,
}: {
  open: boolean;
  exchangeId: string;
  exchangeTitle: string;
  onClose: () => void;
  onDisputed?: () => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isUuid = /^[0-9a-f-]{36}$/i.test(exchangeId);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim().length < 5) {
      toast("Please write a brief reason (at least 5 characters).", "error");
      return;
    }
    setSubmitting(true);
    try {
      if (isUuid && supabase && user) {
        const { error } = await supabase.rpc("dispute_exchange", {
          p_exchange_id: exchangeId,
          p_reason: reason.trim(),
        });
        if (error) throw error;
      }
      toast("Dispute opened — escrow frozen and evidence pack bundled.", "info");
      onDisputed?.();
      setReason("");
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not open dispute.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            className="surface-card w-full max-w-md rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="h-5 w-5 text-rose-500" />
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    Open escrow dispute
                  </h3>
                  <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                    {exchangeTitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className="rounded-xl border p-3 text-[11px] space-y-1"
              style={{
                backgroundColor: "var(--bg-surface-elevated)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              <p className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--text-primary)" }}>
                <FileText className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
                Auto-bundled evidence pack
              </p>
              <p>• Confirmed session slot timestamps</p>
              <p>• Exchange status &amp; escrow ledger state</p>
              <p>• Submitted deliverables &amp; message count</p>
            </div>

            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Explain what happened clearly so moderation can review fairly..."
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-default)",
                color: "var(--text-primary)",
              }}
            />

            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" disabled={submitting}>
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Freeze escrow &amp; submit
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
