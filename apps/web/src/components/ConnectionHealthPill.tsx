"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Wifi, WifiOff } from "lucide-react";

type QualityLevel = "excellent" | "good" | "poor" | "offline";

interface NetInfo {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  addEventListener?: (name: string, cb: () => void) => void;
  removeEventListener?: (name: string, cb: () => void) => void;
}

/** Live network quality indicator using navigator.onLine & Network Information API when supported. */
export function ConnectionHealthPill() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{
    level: QualityLevel;
    label: string;
    rtt: number | null;
    downlink: number | null;
    effectiveType: string;
  }>({
    level: "excellent",
    label: "Live",
    rtt: null,
    downlink: null,
    effectiveType: "wifi/broadband",
  });

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: NetInfo };
    const read = () => {
      if (!navigator.onLine) {
        setState({
          level: "offline",
          label: "Offline",
          rtt: null,
          downlink: null,
          effectiveType: "none",
        });
        return;
      }
      const conn = nav.connection;
      const rtt = typeof conn?.rtt === "number" ? conn.rtt : null;
      const downlink = typeof conn?.downlink === "number" ? conn.downlink : null;
      const eff = conn?.effectiveType ?? "broadband";

      let level: QualityLevel = "excellent";
      if (eff === "slow-2g" || eff === "2g" || (rtt !== null && rtt > 350)) level = "poor";
      else if (eff === "3g" || (rtt !== null && rtt > 150)) level = "good";

      setState({
        level,
        label: level === "excellent" ? "Strong" : level === "good" ? "Stable" : "Weak",
        rtt,
        downlink,
        effectiveType: eff,
      });
    };

    read();
    window.addEventListener("online", read);
    window.addEventListener("offline", read);
    nav.connection?.addEventListener?.("change", read);
    return () => {
      window.removeEventListener("online", read);
      window.removeEventListener("offline", read);
      nav.connection?.removeEventListener?.("change", read);
    };
  }, []);

  const bars = state.level === "excellent" ? 3 : state.level === "good" ? 2 : state.level === "poor" ? 1 : 0;
  const tone =
    state.level === "excellent"
      ? "#10b981"
      : state.level === "good"
        ? "#f59e0b"
        : "#ef4444";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderColor: "var(--border-subtle)",
          color: "var(--text-secondary)",
        }}
        title="Network connection health"
      >
        {state.level === "offline" ? (
          <WifiOff className="h-3 w-3 text-rose-500" />
        ) : (
          <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
            {[1, 2, 3].map((b) => (
              <span
                key={b}
                className="w-[3px] rounded-sm transition-colors"
                style={{
                  height: `${b * 3 + 2}px`,
                  backgroundColor: b <= bars ? tone : "var(--border-default)",
                }}
              />
            ))}
          </span>
        )}
        <span className="hidden sm:inline">{state.label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 bottom-9 z-[90] w-52 rounded-xl border p-3 text-xs shadow-lg space-y-1.5"
            style={{
              backgroundColor: "var(--bg-surface-elevated)",
              borderColor: "var(--border-default)",
            }}
          >
            <div className="flex items-center justify-between font-semibold" style={{ color: "var(--text-primary)" }}>
              <span className="inline-flex items-center gap-1.5">
                <Wifi className="h-3.5 w-3.5" style={{ color: tone }} /> Connection
              </span>
              <span className="capitalize" style={{ color: tone }}>{state.level}</span>
            </div>
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}>
              <span>Link type</span>
              <span className="font-medium uppercase">{state.effectiveType}</span>
            </div>
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}>
              <span>Est. RTT</span>
              <span className="font-medium tabular-nums">
                {state.rtt !== null ? `${state.rtt} ms` : "Browser hidden"}
              </span>
            </div>
            <div className="flex justify-between" style={{ color: "var(--text-muted)" }}>
              <span>Downlink</span>
              <span className="font-medium tabular-nums">
                {state.downlink !== null ? `${state.downlink} Mbps` : "Browser hidden"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
