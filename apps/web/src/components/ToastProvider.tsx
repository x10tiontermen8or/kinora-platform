"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { playKinoraSound } from "@/lib/sound";

type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
}

const ToastContext = createContext<{
  toast: (message: string, kind?: ToastKind) => void;
}>({
  toast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, kind: ToastKind = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setItems((prev) => [...prev.slice(-3), { id, kind, message }]);
      playKinoraSound(kind === "success" ? "verified" : kind === "error" ? "error" : "click");
      setTimeout(() => dismiss(id), 3600);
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
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="surface-card pointer-events-auto flex max-w-xs items-center gap-2.5 rounded-2xl px-4 py-3 text-xs"
                style={{ color: "var(--text-primary)" }}
              >
                <Icon className="h-4 w-4 shrink-0" style={{ color: iconColor }} />
                <span className="flex-1 leading-snug">{item.message}</span>
                <button
                  onClick={() => dismiss(item.id)}
                  className="cursor-pointer opacity-60 hover:opacity-100"
                  aria-label="Dismiss notification"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
