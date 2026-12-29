"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, IndianRupee, Loader2, ShieldCheck, X } from "lucide-react";
import { useToast } from "./ToastProvider";

interface OrderResponse {
  mode: string;
  invoiceNumber: string;
  title: string;
  note: string;
  breakdown: {
    milestoneAmountInr: number;
    platformFeePct: number;
    platformFeeInr: number;
    gstOnFeePct: number;
    gstInr: number;
    totalPayableInr: number;
  };
}

/** Razorpay Test-Mode checkout modal wired to /api/v1/payments/order & printable GST invoice. */
export function EscrowCheckoutModal({
  defaultAmount = 25000,
  defaultTitle = "Core Build Milestone",
}: {
  defaultAmount?: number;
  defaultTitle?: string;
}) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [title, setTitle] = useState(defaultTitle);
  useEffect(() => { setMounted(true); }, []);
  const [amount, setAmount] = useState(String(defaultAmount));
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [webhookStatus, setWebhookStatus] = useState<string | null>(null);

  const createOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setWebhookStatus(null);
    try {
      const res = await fetch("/api/v1/payments/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: `esc-${Date.now()}`,
          amountInr: Number(amount),
          title: title.trim() || "Paid Collaboration Milestone",
        }),
      });
      const json = (await res.json()) as OrderResponse & { error?: string };
      if (!res.ok) {
        toast(json.error ?? "Failed to create escrow order.", "error");
        return;
      }
      setOrder(json);
      toast(`Order ${json.invoiceNumber} prepared (${json.mode}).`, "success");
    } finally {
      setLoading(false);
    }
  };

  const simulateWebhook = async () => {
    if (!order) return;
    setLoading(true);
    try {
      const res = await fetch("/api/v1/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-event-id": `evt_sim_${order.invoiceNumber}`,
        },
        body: JSON.stringify({
          event: "payment.captured",
          invoiceNumber: order.invoiceNumber,
          amountInr: order.breakdown.totalPayableInr,
        }),
      });
      const json = (await res.json()) as { mode?: string; duplicate?: boolean; error?: string };
      if (!res.ok) {
        setWebhookStatus(json.error ?? "Webhook check rejected (check secret config).");
        return;
      }
      setWebhookStatus(
        json.duplicate
          ? "Idempotent duplicate ignored cleanly."
          : `Webhook processed (${json.mode ?? "SANDBOX"}) — ready for live keys.`,
      );
      toast("Webhook idempotency check complete.", "success");
    } finally {
      setLoading(false);
    }
  };

  const invoiceUrl = order
    ? `/api/v1/payments/invoice?invoice=${encodeURIComponent(order.invoiceNumber)}&title=${encodeURIComponent(order.title)}&amount=${order.breakdown.milestoneAmountInr}`
    : "#";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer hover:opacity-90"
        style={{ backgroundColor: "var(--accent)" }}
      >
        <IndianRupee className="h-3.5 w-3.5" /> Test Escrow Checkout
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
                onClick={() => setOpen(false)}
              >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border p-6 shadow-2xl space-y-4"
              style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-default)" }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    Paid Escrow Checkout (INR)
                  </h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Razorpay-ready sandbox flow · Strictly separate from non-cash credits.
                  </p>
                </div>
                <button type="button" onClick={() => setOpen(false)} className="rounded-full p-1 cursor-pointer hover:bg-[var(--bg-hover)]" style={{ color: "var(--text-muted)" }}>
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={createOrder} className="space-y-3">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Milestone title"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
                <input
                  required
                  type="number"
                  min={500}
                  step={100}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Amount (INR)"
                  className="w-full rounded-xl border px-3.5 py-2 text-xs outline-none tabular-nums"
                  style={{ borderColor: "var(--border-default)", backgroundColor: "var(--bg-input)", color: "var(--text-primary)" }}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Prepare Order &amp; Tax Breakdown
                </button>
              </form>

              {order && (
                <div className="rounded-xl border p-4 space-y-2 text-xs" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
                  <div className="flex items-center justify-between font-semibold" style={{ color: "var(--text-primary)" }}>
                    <span>{order.invoiceNumber}</span>
                    <span className="text-[10px] text-emerald-500">{order.mode}</span>
                  </div>
                  <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                    <span>Milestone principal</span>
                    <span className="tabular-nums">₹{order.breakdown.milestoneAmountInr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                    <span>Platform fee ({order.breakdown.platformFeePct}%)</span>
                    <span className="tabular-nums">₹{order.breakdown.platformFeeInr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between" style={{ color: "var(--text-secondary)" }}>
                    <span>GST on fee ({order.breakdown.gstOnFeePct}%)</span>
                    <span className="tabular-nums">₹{order.breakdown.gstInr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 font-semibold" style={{ borderColor: "var(--border-subtle)", color: "var(--text-primary)" }}>
                    <span>Total Client Payable</span>
                    <span className="tabular-nums">₹{order.breakdown.totalPayableInr.toLocaleString("en-IN")}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={invoiceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold hover:bg-[var(--bg-hover)]"
                      style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                    >
                      <FileText className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} /> GST Invoice PDF
                    </a>
                    <button
                      type="button"
                      onClick={() => void simulateWebhook()}
                      disabled={loading}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
                      style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" /> Test Webhook
                    </button>
                  </div>

                  {webhookStatus && (
                    <p className="flex items-center gap-1.5 pt-1 text-[11px] text-emerald-500">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {webhookStatus}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
