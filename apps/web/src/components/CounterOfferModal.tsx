"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Coins, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";
import { useToast } from "./ToastProvider";

export function CounterOfferModal({
  open,
  exchangeTitle,
  onClose,
}: {
  open: boolean;
  exchangeTitle: string;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [slot, setSlot] = useState("Sat · 4:00 PM IST");
  const [credits, setCredits] = useState("25");
  const [note, setNote] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast(`Counter-offer sent (${slot}${credits ? ` · ${credits} cr` : ""}).`, "success");
    setNote("");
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
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={KINORA_SPRING}
            className="surface-card w-full max-w-md rounded-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  Propose Counter-Offer
                </h3>
                <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                  {exchangeTitle}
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
              <label className="flex items-center gap-1.5 text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                <Calendar className="h-3.5 w-3.5" /> Alternate time slot
              </label>
              <input
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
                <Coins className="h-3.5 w-3.5" /> Proposed credits (optional)
              </label>
              <input
                type="number"
                min={0}
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full rounded-xl border px-3 py-2 text-xs outline-none"
                style={{
                  borderColor: "var(--border-default)",
                  backgroundColor: "var(--bg-input)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Any deliverable tweaks or session expectations..."
              className="w-full rounded-xl border px-3 py-2 text-xs outline-none resize-none"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            />

            <button
              type="submit"
              className="w-full rounded-full py-2.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
              }}
            >
              Send counter-offer
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
