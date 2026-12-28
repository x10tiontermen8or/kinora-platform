"use client";

import React, { useEffect, useState } from "react";
import { Bell, Moon } from "lucide-react";
import { useToast } from "./ToastProvider";

interface Prefs {
  exchanges: boolean;
  missions: boolean;
  messages: boolean;
  emailDigest: boolean;
  quietHours: string;
}

const DEFAULT_PREFS: Prefs = {
  exchanges: true,
  missions: true,
  messages: true,
  emailDigest: false,
  quietHours: "22:00 – 07:00",
};

export function NotificationPrefsCard() {
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("kinora-notif-prefs");
      if (saved) setPrefs({ ...DEFAULT_PREFS, ...(JSON.parse(saved) as Partial<Prefs>) });
    } catch {
      // Ignore storage error
    }
  }, []);

  const update = (patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem("kinora-notif-prefs", JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    toast("Notification preference saved.", "success");
  };

  const toggles: Array<{ key: keyof Omit<Prefs, "quietHours">; label: string; desc: string }> = [
    { key: "exchanges", label: "Exchange updates", desc: "Proposals, acceptances, and completions" },
    { key: "missions", label: "Mission activity", desc: "Task assignments and verified proof reviews" },
    { key: "messages", label: "Direct messages", desc: "Realtime chat pings from collaborators" },
    { key: "emailDigest", label: "Weekly email digest", desc: "Summary of swaps, credits, and matches" },
  ];

  return (
    <section className="surface-card rounded-2xl p-6 space-y-4 lg:col-span-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Bell className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Notification Preferences &amp; Quiet Hours
        </h2>
        <span className="inline-flex items-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
          <Moon className="h-3 w-3" /> {prefs.quietHours}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {toggles.map((item) => {
          const on = prefs[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => update({ [item.key]: !on })}
              className="flex items-center justify-between gap-3 rounded-xl border p-3.5 text-left cursor-pointer hover:bg-[var(--bg-hover)]"
              style={{
                borderColor: "var(--border-subtle)",
                backgroundColor: "var(--bg-surface-elevated)",
              }}
            >
              <div>
                <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  {item.label}
                </p>
                <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                  {item.desc}
                </p>
              </div>
              <span
                className="relative h-5 w-9 shrink-0 rounded-full transition-colors"
                style={{ backgroundColor: on ? "var(--accent)" : "var(--ring-track)" }}
              >
                <span
                  className="absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform"
                  style={{ left: on ? "18px" : "2px" }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
