"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Bookmark, Database, Plus, X } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { createClient } from "@/lib/supabase/client";

export interface SavedSearchPreset {
  id: string;
  label: string;
  query: string;
  mode: string;
}

const STORAGE_KEY = "kinora-saved-discover-presets-v1";

/** Save and re-apply Discover filter/search presets (synced to Supabase saved_searches when signed in). */
export function SavedSearchChips({
  currentQuery,
  currentMode,
  onApply,
}: {
  currentQuery: string;
  currentMode: string;
  onApply: (preset: SavedSearchPreset) => void;
}) {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [presets, setPresets] = useState<SavedSearchPreset[]>([]);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    if (user && supabase) {
      void supabase
        .from("saved_searches")
        .select("id, label, query, mode")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(8)
        .then(({ data }) => {
          if (data) {
            setPresets(data);
            setSynced(true);
          }
        });
      return;
    }

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPresets(parsed.slice(0, 6));
      }
    } catch {
      // Ignore
    }
  }, [supabase, user]);

  const persistLocal = (next: SavedSearchPreset[]) => {
    setPresets(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  const canSave = currentQuery.trim().length > 0 || currentMode !== "All";

  const saveCurrent = async () => {
    if (!canSave) return;
    const label = [currentQuery.trim(), currentMode !== "All" ? currentMode : ""].filter(Boolean).join(" · ");
    if (!label) return;
    if (presets.some((p) => p.label.toLowerCase() === label.toLowerCase())) return;

    if (user && supabase) {
      const { data } = await supabase
        .from("saved_searches")
        .insert({ user_id: user.id, label: label.slice(0, 40), query: currentQuery.trim(), mode: currentMode })
        .select("id, label, query, mode")
        .single();
      if (data) {
        setPresets((prev) => [data, ...prev].slice(0, 8));
        setSynced(true);
      }
      return;
    }

    const next: SavedSearchPreset[] = [
      { id: `${Date.now()}`, label: label.slice(0, 26), query: currentQuery.trim(), mode: currentMode },
      ...presets,
    ].slice(0, 6);
    persistLocal(next);
  };

  const remove = async (id: string) => {
    if (user && supabase && /^[0-9a-f-]{36}$/i.test(id)) {
      await supabase.from("saved_searches").delete().eq("id", id).eq("user_id", user.id);
      setPresets((prev) => prev.filter((p) => p.id !== id));
      return;
    }
    persistLocal(presets.filter((p) => p.id !== id));
  };

  if (presets.length === 0 && !canSave) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5 mb-4">
      <span className="inline-flex items-center gap-1 text-[10px] font-medium mr-1" style={{ color: "var(--text-muted)" }}>
        <Bookmark className="h-3 w-3" style={{ color: "var(--accent)" }} /> Saved
        {synced && <Database className="h-2.5 w-2.5 text-emerald-500" />}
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
            onClick={() => void remove(p.id)}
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
          onClick={() => void saveCurrent()}
          className="inline-flex items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
        >
          <Plus className="h-3 w-3" /> Save filter
        </button>
      )}
    </div>
  );
}
