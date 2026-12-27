"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;
const SLOTS = ["MORNING", "AFTERNOON", "EVENING"] as const;

export function AvailabilityGrid() {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const { toast } = useToast();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(["TUE:EVENING", "THU:EVENING", "SAT:AFTERNOON", "SUN:MORNING"]),
  );

  const load = useCallback(async () => {
    if (!supabase || !user) return;
    const { data } = await supabase
      .from("availability")
      .select("day_of_week, time_range")
      .eq("user_id", user.id);
    if (data && data.length > 0) {
      setSelected(new Set(data.map((r) => `${r.day_of_week}:${r.time_range}`)));
    }
  }, [supabase, user]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleSlot = async (day: string, slot: string) => {
    const key = `${day}:${slot}`;
    const wasSelected = selected.has(key);
    setSelected((prev) => {
      const next = new Set(prev);
      if (wasSelected) next.delete(key);
      else next.add(key);
      return next;
    });

    if (!supabase || !user) return;
    if (wasSelected) {
      await supabase
        .from("availability")
        .delete()
        .eq("user_id", user.id)
        .eq("day_of_week", day)
        .eq("time_range", slot);
    } else {
      await supabase
        .from("availability")
        .insert({ user_id: user.id, day_of_week: day, time_range: slot });
    }
    toast(`Updated ${day} ${slot.toLowerCase()}`, "info");
  };

  return (
    <div className="surface-card rounded-2xl p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4" style={{ color: "var(--accent)" }} />
          <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Weekly availability
          </h3>
        </div>
        <span className="text-[11px] tabular-nums" style={{ color: "var(--text-muted)" }}>
          {selected.size} active slots
        </span>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[380px] space-y-2">
          <div className="grid grid-cols-8 gap-1.5 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
            <span />
            {DAYS.map((d) => (
              <span key={d} className="text-center">
                {d}
              </span>
            ))}
          </div>

          {SLOTS.map((slot) => (
            <div key={slot} className="grid grid-cols-8 gap-1.5 items-center">
              <span className="text-[10px] font-medium capitalize" style={{ color: "var(--text-secondary)" }}>
                {slot.slice(0, 3).toLowerCase()}
              </span>
              {DAYS.map((day) => {
                const active = selected.has(`${day}:${slot}`);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleSlot(day, slot)}
                    aria-label={`${day} ${slot}`}
                    className="h-7 rounded-lg border transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--accent)" : "var(--bg-surface-elevated)",
                      borderColor: active ? "var(--accent)" : "var(--border-subtle)",
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
