"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Copy, FileText, Printer, X } from "lucide-react";
import type { CreditTransaction } from "@kinora/types";
import { useToast } from "./ToastProvider";

/** Printable non-cash ledger statement preview + copyable Markdown summary. */
export function LedgerStatementModal({
  ledger,
  balance,
}: {
  ledger: CreditTransaction[];
  balance: number;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();
  useEffect(() => { setMounted(true); }, []);

  const stats = useMemo(() => {
    const earned = ledger.filter((l) => l.amount > 0).reduce((s, l) => s + l.amount, 0);
    const spent = ledger.filter((l) => l.amount < 0).reduce((s, l) => s + Math.abs(l.amount), 0);
    return { earned, spent };
  }, [ledger]);

  const copyMarkdown = () => {
    const lines = [
      `# KINORA Non-Cash Credit Statement`,
      `- Generated: ${new Date().toISOString().slice(0, 10)}`,
      `- Balance: ${balance} cr | Total In: +${stats.earned} cr | Total Out: -${stats.spent} cr`,
      ``,
      `| Date | Type | Description | Amount |`,
      `| --- | --- | --- | ---: |`,
      ...ledger.slice(0, 25).map((tx) => `| ${tx.createdAt} | ${tx.type} | ${tx.description.replace(/\|/g, "/")} | ${tx.amount > 0 ? `+${tx.amount}` : tx.amount} |`),
    ].join("\n");
    navigator.clipboard?.writeText(lines).then(
      () => toast("Statement copied as Markdown.", "success"),
      () => toast("Could not access clipboard.", "error"),
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--bg-surface)",
          color: "var(--text-primary)",
        }}
      >
        <FileText className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
        Statement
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
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border p-6 shadow-2xl space-y-4 max-h-[85vh] overflow-y-auto"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-default)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    Non-Cash Credit Statement
                  </h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Strictly non-cash skill-exchange credits · Separate from paid INR escrow.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Close statement"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: "Balance", value: `${balance} cr`, color: "var(--text-primary)" },
                  { label: "Total In", value: `+${stats.earned} cr`, color: "#10b981" },
                  { label: "Total Out", value: `-${stats.spent} cr`, color: "#8b5cf6" },
                ].map((box) => (
                  <div
                    key={box.label}
                    className="rounded-xl border p-3"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}
                  >
                    <p className="text-[10px] uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                      {box.label}
                    </p>
                    <p className="text-lg font-semibold tabular-nums mt-0.5" style={{ color: box.color }}>
                      {box.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl border overflow-hidden" style={{ borderColor: "var(--border-subtle)" }}>
                <table className="w-full text-left text-xs">
                  <thead style={{ backgroundColor: "var(--bg-surface-elevated)", color: "var(--text-muted)" }}>
                    <tr>
                      <th className="px-3 py-2 font-medium">Date</th>
                      <th className="px-3 py-2 font-medium">Entry</th>
                      <th className="px-3 py-2 font-medium text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ledger.slice(0, 15).map((tx) => (
                      <tr key={tx.id} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                        <td className="px-3 py-2 whitespace-nowrap tabular-nums" style={{ color: "var(--text-muted)" }}>
                          {tx.createdAt}
                        </td>
                        <td className="px-3 py-2" style={{ color: "var(--text-primary)" }}>
                          {tx.description}
                        </td>
                        <td
                          className="px-3 py-2 text-right font-semibold tabular-nums"
                          style={{ color: tx.amount >= 0 ? "#10b981" : "#8b5cf6" }}
                        >
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap justify-end gap-2 print:hidden">
                <button
                  type="button"
                  onClick={copyMarkdown}
                  className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Markdown
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white cursor-pointer hover:opacity-90"
                  style={{ backgroundColor: "var(--accent)" }}
                >
                  <Printer className="h-3.5 w-3.5" /> Print / Save PDF
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
