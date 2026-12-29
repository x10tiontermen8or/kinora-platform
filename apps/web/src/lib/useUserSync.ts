"use client";

import { createClient } from "./supabase/client";

export interface SyncedUserPrefs {
  weekly_goal: number;
  weekly_completed: number;
  density: "compact" | "comfortable" | "spacious";
  high_contrast: boolean;
  reduced_motion: boolean;
  reading_spacing: boolean;
  painted_slots: string[];
}

export async function loadUserPreferences(userId: string): Promise<Partial<SyncedUserPrefs> | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("user_preferences")
    .select("weekly_goal, weekly_completed, density, high_contrast, reduced_motion, reading_spacing, painted_slots")
    .eq("user_id", userId)
    .maybeSingle();
  return data as Partial<SyncedUserPrefs> | null;
}

export async function saveUserPreferences(userId: string, patch: Partial<SyncedUserPrefs>): Promise<void> {
  const supabase = createClient();
  if (!supabase) return;
  await supabase.from("user_preferences").upsert(
    {
      user_id: userId,
      ...patch,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
}
