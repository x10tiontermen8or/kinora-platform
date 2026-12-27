"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, MessageSquare, Repeat2, Sparkles } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { EASE_LUXURY } from "./MotionPrimitives";

interface NotifItem {
  id: string;
  notification_type: string;
  title: string;
  body: string | null;
  read_at: string | null;
  created_at: string;
}

const SAMPLE_NOTIFS: NotifItem[] = [
  {
    id: "sn-1",
    notification_type: "EXCHANGE_REQUEST",
    title: "New direct swap proposal",
    body: "Ananya Verma wants to trade UI/UX Design for Arduino & IoT.",
    read_at: null,
    created_at: "2h ago",
  },
  {
    id: "sn-2",
    notification_type: "CIRCULAR_MATCH",
    title: "3-way circular match found (93%)",
    body: "Gaurav → Kabir → Ananya → Gaurav is ready for review.",
    read_at: null,
    created_at: "5h ago",
  },
  {
    id: "sn-3",
    notification_type: "MISSION_UPDATE",
    title: "Task moved to Review",
    body: "Meera moved 'Animate hero circular swap visualizer' to Review.",
    read_at: "read",
    created_at: "1d ago",
  },
];

export function NotificationsBell() {
  const supabase = useMemo(() => createClient(), []);
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotifItem[]>(SAMPLE_NOTIFS);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  useEffect(() => {
    if (!supabase || !user) {
      setItems(SAMPLE_NOTIFS);
      return;
    }

    supabase
      .from("notifications")
      .select("id, notification_type, title, body, read_at, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(12)
      .then(({ data }) => {
        if (data && data.length > 0) setItems(data as NotifItem[]);
        else setItems([]);
      });

    const channel = supabase
      .channel(`notifs-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setItems((prev) => [payload.new as NotifItem, ...prev]);
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  const unreadCount = items.filter((n) => !n.read_at).length;

  const markAllRead = async () => {
    const nowIso = new Date().toISOString();
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? nowIso })));
    if (supabase && user) {
      await supabase
        .from("notifications")
        .update({ read_at: nowIso })
        .eq("user_id", user.id)
        .is("read_at", null);
    }
  };

  const iconFor = (type: string) => {
    if (type === "EXCHANGE_REQUEST") return Repeat2;
    if (type === "MESSAGE") return MessageSquare;
    return Sparkles;
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer shrink-0"
        style={{
          borderColor: "var(--border-default)",
          backgroundColor: "var(--bg-surface-elevated)",
          color: "var(--text-primary)",
        }}
        aria-label="Notifications"
        title="Notifications"
      >
        <Bell className="h-3.5 w-3.5" strokeWidth={1.9} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-violet-500 px-1 text-[9px] font-bold text-white shadow-[0_0_10px_rgba(139,92,246,0.75)]"
          >
            {unreadCount}
          </motion.span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.22, ease: EASE_LUXURY }}
            className="glass-panel fixed left-4 right-4 top-20 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-3 sm:w-80 overflow-hidden rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] z-[60]"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">Notifications</span>
                {!user && (
                  <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[9px] uppercase tracking-wider text-slate-400">
                    Preview
                  </span>
                )}
              </div>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-violet-300 hover:text-violet-200 cursor-pointer"
                >
                  <CheckCheck className="h-3 w-3" /> Mark read
                </button>
              )}
            </div>

            <div className="max-h-80 divide-y divide-white/[0.05] overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-slate-500">
                  You&apos;re all caught up.
                </p>
              ) : (
                items.map((n) => {
                  const Icon = iconFor(n.notification_type);
                  const unread = !n.read_at;
                  return (
                    <div
                      key={n.id}
                      className={`flex items-start gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.03] ${
                        unread ? "bg-violet-500/[0.05]" : ""
                      }`}
                    >
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                        <Icon className="h-3.5 w-3.5 text-violet-300" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-white">{n.title}</p>
                          {unread && (
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                          )}
                        </div>
                        {n.body && (
                          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-400">
                            {n.body}
                          </p>
                        )}
                        <p className="mt-1 text-[10px] text-slate-600">
                          {n.created_at.includes("T")
                            ? new Date(n.created_at).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                              })
                            : n.created_at}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
