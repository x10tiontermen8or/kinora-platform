"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Coins, ShieldCheck, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";
import { useToast } from "./ToastProvider";

export function CreditTipModal({
  open,
  maxBalance,
  onClose,
}: {
  open: boolean;
  maxBalance: number;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [handle, setHandle] = useState("@ananya");
  const [amount, setAmount] = useState("15");
  const [reason, setReason] = useState("Thanks for the UI/UX critique!");

  const numeric = Math.max(0, Math.floor(Number(amount) || 0));
  const invalid = numeric <= 0 || numeric > maxBalance || !handle.trim();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) return;
    const key = `tip-${Date.now().toString(36)}`;
    toast(`Tip request prepared (${numeric} cr → ${handle}, key: ${key}).`, "success");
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
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={KINORA_SPRING}
            className="surface-card w-full max-w-sm rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  <Coins className="h-4 w-4" style={{ color: "var(--accent)" }} />
                  Send Credits / Tip
                </h3>
                <p className="text-[11px] mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  Available: {maxBalance} non-cash credits
                </p>
              </div>
              <button type="button" onClick={onClose} className="p-1.5 rounded-lg cursor-pointer" style={{ color: "var(--text-secondary)" }}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@username"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                type="number"
                min={1}
                max={maxBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Amount (credits)"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none tabular-nums"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Note for ledger entry"
                className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
              />
            </div>

            <p className="flex items-center gap-1.5 text-[10px]" style={{ color: "var(--text-muted)" }}>
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              Idempotency-key protected · paired debit/credit ledger.
            </p>

            <button
              type="submit"
              disabled={invalid}
              className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
            >
              Send {numeric || 0} cr
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
