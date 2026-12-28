"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/components/AuthProvider";

/**
 * Lightweight live unread notification/message counter for sidebar and mobile tab bar.
 */
export function useUnreadMessagesCount(): number {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!supabase || !user) {
      setCount(0);
      return;
    }

    const fetchCount = async () => {
      const { count: n } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .is("read_at", null);
      setCount(n ?? 0);
    };

    void fetchCount();

    const channel = supabase
      .channel(`unread-badge:${user.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        () => void fetchCount(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  return count;
}
