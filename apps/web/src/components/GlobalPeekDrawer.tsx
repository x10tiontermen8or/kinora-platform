"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";

export interface PeekPayload {
  eyebrow?: string;
  title: string;
  summary: string;
  href?: string;
  meta?: Array<{ label: string; value: string }>;
}

const EVENT_NAME = "kinora:peek";

export function openPeekDrawer(payload: PeekPayload) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<PeekPayload>(EVENT_NAME, { detail: payload }));
}

/** Global right-hand spring-animated Peek Sheet preserving underlying page scroll/context. */
export function GlobalPeekDrawer() {
  const [payload, setPayload] = useState<PeekPayload | null>(null);

  useEffect(() => {
    const onPeek = (e: Event) => {
      const detail = (e as CustomEvent<PeekPayload>).detail;
      if (detail) setPayload(detail);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPayload(null);
    };
    window.addEventListener(EVENT_NAME, onPeek);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT_NAME, onPeek);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <AnimatePresence>
      {payload && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[95] flex justify-end bg-black/45 backdrop-blur-[2px]"
          onClick={() => setPayload(null)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={payload.title}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="h-full w-full max-w-sm border-l p-6 shadow-2xl flex flex-col gap-5 overflow-y-auto"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-default)" }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                {payload.eyebrow && (
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--accent-text)" }}>
                    {payload.eyebrow}
                  </p>
                )}
                <h2 className="mt-1 text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
                  {payload.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPayload(null)}
                className="rounded-full p-1.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close peek drawer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              {payload.summary}
            </p>

            {payload.meta && payload.meta.length > 0 && (
              <div className="space-y-2 rounded-2xl border p-4" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface-elevated)" }}>
                {payload.meta.map((m) => (
                  <div key={m.label} className="flex items-center justify-between text-xs">
                    <span style={{ color: "var(--text-muted)" }}>{m.label}</span>
                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{m.value}</span>
                  </div>
                ))}
              </div>
            )}

            {payload.href && (
              <Link
                href={payload.href}
                onClick={() => setPayload(null)}
                className="mt-auto inline-flex items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold text-white hover:opacity-90"
                style={{ backgroundColor: "var(--accent)" }}
              >
                Open full view <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
