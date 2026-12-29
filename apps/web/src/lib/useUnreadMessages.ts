"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";

/**
 * Live unread notification counter for sidebar, mobile dock, and tab title.
 * Uses a per-instance channel topic so multiple consumers never collide on
 * @supabase/supabase-js v2 postgres_changes callbacks after subscribe().
 */
export function useUnreadMessagesCount(): number {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const instanceId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!supabase || !user) {
      setCount(0);
      return;
    }

    let cancelled = false;

    const fetchCount = async () => {
      try {
        const { count: n } = await supabase
          .from("notifications")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id)
          .is("read_at", null);
        if (!cancelled) setCount(n ?? 0);
      } catch {
        // Keep last known count on transient network issues
      }
    };

    void fetchCount();

    const channel = supabase
      .channel(`unread-badge:${user.id}:${instanceId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        () => void fetchCount(),
      )
      .subscribe();

    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
    };
  }, [supabase, user, instanceId]);

  return count;
}
