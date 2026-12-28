"use client";

import React, { useEffect, useState } from "react";
import { Bookmark, Plus, X } from "lucide-react";

export interface SavedSearchPreset {
  id: string;
  label: string;
  query: string;
  mode: string;
}

const STORAGE_KEY = "kinora-saved-discover-presets-v1";

/** Save and re-apply Discover filter/search presets locally. */
export function SavedSearchChips({
  currentQuery,
  currentMode,
  onApply,
}: {
  currentQuery: string;
  currentMode: string;
  onApply: (preset: SavedSearchPreset) => void;
}) {
  const [presets, setPresets] = useState<SavedSearchPreset[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPresets(parsed.slice(0, 6));
      }
    } catch {
      // Ignore
    }
  }, []);

  const persist = (next: SavedSearchPreset[]) => {
    setPresets(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const canSave = currentQuery.trim().length > 0 || currentMode !== "ALL";

  const saveCurrent = () => {
    if (!canSave) return;
    const label = [currentQuery.trim(), currentMode !== "ALL" ? currentMode : ""].filter(Boolean).join(" · ");
    if (!label) return;
    if (presets.some((p) => p.label.toLowerCase() === label.toLowerCase())) return;
    const next: SavedSearchPreset[] = [
      { id: `${Date.now()}`, label: label.slice(0, 26), query: currentQuery.trim(), mode: currentMode },
      ...presets,
    ].slice(0, 6);
    persist(next);
  };

  const remove = (id: string) => persist(presets.filter((p) => p.id !== id));

  if (presets.length === 0 && !canSave) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-4">
      <span className="inline-flex items-center gap-1 text-[10px] font-medium mr-1" style={{ color: "var(--text-muted)" }}>
        <Bookmark className="h-3 w-3" style={{ color: "var(--accent)" }} /> Saved
      </span>
      {presets.map((p) => (
        <span
          key={p.id}
          className="inline-flex items-center gap-1 rounded-full border pl-2.5 pr-1 py-0.5 text-[11px]"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
        >
          <button
            type="button"
            onClick={() => onApply(p)}
            className="cursor-pointer hover:text-[var(--text-primary)]"
          >
            {p.label}
          </button>
          <button
            type="button"
            onClick={() => remove(p.id)}
            className="rounded-full p-0.5 cursor-pointer hover:bg-[var(--bg-hover)]"
            aria-label={`Remove saved search ${p.label}`}
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </span>
      ))}
      {canSave && (
        <button
          type="button"
          onClick={saveCurrent}
          className="inline-flex items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
        >
          <Plus className="h-3 w-3" /> Save filter
        </button>
      )}
    </div>
  );
}
