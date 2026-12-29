"use client";

import React, { useEffect, useState } from "react";
import { Accessibility, Database, RotateCcw } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { loadUserPreferences, saveUserPreferences } from "@/lib/useUserSync";

type Density = "comfortable" | "compact" | "spacious";

interface A11yPrefs {
  density: Density;
  contrast: boolean;
  reducedMotion: boolean;
  readingSpacing: boolean;
}

const STORAGE_KEY = "kinora-a11y-prefs-v1";
const DEFAULTS: A11yPrefs = {
  density: "comfortable",
  contrast: false,
  reducedMotion: false,
  readingSpacing: false,
};

function applyA11yPrefs(prefs: A11yPrefs) {
  const root = document.documentElement;
  root.setAttribute("data-density", prefs.density);
  if (prefs.contrast) root.setAttribute("data-contrast", "high");
  else root.removeAttribute("data-contrast");
  if (prefs.reducedMotion) root.setAttribute("data-motion", "reduced");
  else root.removeAttribute("data-motion");
  if (prefs.readingSpacing) root.setAttribute("data-reading", "wide");
  else root.removeAttribute("data-reading");
}

/** Persistent density, contrast, motion & spacing controls synced to Supabase when signed in. */
export function A11yPreferencesBar() {
  const { user } = useAuth();
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULTS);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const merged = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<A11yPrefs>) };
        setPrefs(merged);
        applyA11yPrefs(merged);
      }
    } catch {
      // Ignore
    }
    if (!user) return;
    void loadUserPreferences(user.id).then((remote) => {
      if (!remote) return;
      const merged: A11yPrefs = {
        density: remote.density ?? DEFAULTS.density,
        contrast: Boolean(remote.high_contrast),
        reducedMotion: Boolean(remote.reduced_motion),
        readingSpacing: Boolean(remote.reading_spacing),
      };
      setPrefs(merged);
      applyA11yPrefs(merged);
      setSynced(true);
    });
  }, [user]);

  const update = (next: A11yPrefs) => {
    setPrefs(next);
    applyA11yPrefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    if (user) {
      void saveUserPreferences(user.id, {
        density: next.density,
        high_contrast: next.contrast,
        reduced_motion: next.reducedMotion,
        reading_spacing: next.readingSpacing,
      }).then(() => setSynced(true));
    }
  };

  return (
    <section className="surface-card rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Accessibility className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Accessibility &amp; Display Density
            {synced && (
              <span className="ml-1 inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-500">
                <Database className="h-3 w-3" /> Synced
              </span>
            )}
          </h2>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Applies immediately across every page and syncs across devices when signed in.
          </p>
        </div>
        <button
          type="button"
          onClick={() => update(DEFAULTS)}
          className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>UI density</p>
        <div className="inline-flex rounded-full border p-0.5 gap-0.5" style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}>
          {(["compact", "comfortable", "spacious"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => update({ ...prefs, density: d })}
              className="rounded-full px-3 py-1 text-xs font-medium capitalize cursor-pointer"
              style={{
                backgroundColor: prefs.density === d ? "var(--bg-surface-elevated)" : "transparent",
                color: prefs.density === d ? "var(--text-primary)" : "var(--text-muted)",
              }}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {[
          { key: "contrast" as const, label: "High-contrast borders" },
          { key: "reducedMotion" as const, label: "Reduce motion" },
          { key: "readingSpacing" as const, label: "Wide reading spacing" },
        ].map((item) => {
          const on = prefs[item.key];
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => update({ ...prefs, [item.key]: !on })}
              className="flex items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-medium cursor-pointer transition-colors"
              style={{
                borderColor: on ? "var(--accent)" : "var(--border-subtle)",
                backgroundColor: on ? "var(--accent-soft)" : "var(--bg-surface-elevated)",
                color: on ? "var(--accent)" : "var(--text-primary)",
              }}
              aria-pressed={on}
            >
              <span>{item.label}</span>
              <span className="text-[10px] font-bold uppercase">{on ? "On" : "Off"}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
