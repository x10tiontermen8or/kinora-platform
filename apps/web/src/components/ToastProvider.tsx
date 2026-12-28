"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, RotateCcw, X } from "lucide-react";
import { playKinoraSound } from "@/lib/sound";

type ToastKind = "success" | "error" | "info";

export interface ToastOptions {
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs: number;
}

const ToastContext = createContext<{
  toast: (message: string, kind?: ToastKind, options?: ToastOptions) => void;
}>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

/** #7 Undo-able Action Toasts with animated lifetime bar */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, kind: ToastKind = "info", options?: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const durationMs = options?.durationMs ?? (options?.onAction ? 5200 : 3600);
      setItems((prev) => [
        ...prev.slice(-3),
        {
          id,
          kind,
          message,
          actionLabel: options?.actionLabel,
          onAction: options?.onAction,
          durationMs,
        },
      ]);
      playKinoraSound(kind === "success" ? "verified" : kind === "error" ? "error" : "click");
      setTimeout(() => dismiss(id), durationMs);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-[95] flex flex-col gap-2 lg:bottom-6"
      >
        <AnimatePresence>
          {items.map((item) => {
            const Icon =
              item.kind === "success"
                ? CheckCircle2
                : item.kind === "error"
                  ? AlertCircle
                  : Info;
            const iconColor =
              item.kind === "success"
                ? "#10b981"
                : item.kind === "error"
                  ? "#f43f5e"
                  : "var(--accent)";
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.22 }}
                className="surface-card pointer-events-auto relative overflow-hidden flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-xs"
                style={{ color: "var(--text-primary)" }}
              >
                <Icon className="h-4 w-4 shrink-0" style={{ color: iconColor }} />
                <span className="flex-1 leading-snug">{item.message}</span>
                {item.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      item.onAction?.();
                      dismiss(item.id);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
                    style={{ borderColor: "var(--accent)", color: "var(--accent-text)" }}
                  >
                    <RotateCcw className="h-2.5 w-2.5" />
                    {item.actionLabel ?? "Undo"}
                  </button>
                )}
                <button
                  onClick={() => dismiss(item.id)}
                  className="cursor-pointer opacity-60 hover:opacity-100"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
                {/* Animated countdown progress bar */}
                <motion.span
                  aria-hidden="true"
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{ duration: item.durationMs / 1000, ease: "linear" }}
                  style={{
                    transformOrigin: "left",
                    backgroundColor: iconColor,
                    opacity: 0.45,
                  }}
                  className="absolute inset-x-0 bottom-0 h-[2px]"
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
