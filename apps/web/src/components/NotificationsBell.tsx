"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Briefcase,
  Building2,
  CheckCheck,
  ChevronRight,
  Coins,
  MessageSquare,
  Repeat2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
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
  href?: string;
  payload?: { href?: string };
}

const READ_STORAGE_KEY = "kinora-read-notifs";

const SAMPLE_NOTIFS: NotifItem[] = [
  {
    id: "sn-1",
    notification_type: "EXCHANGE_REQUEST",
    title: "New direct swap proposal",
    body: "Ananya Verma wants to trade UI/UX Design for Arduino & IoT.",
    read_at: null,
    created_at: "2h ago",
    href: "/exchanges",
  },
  {
    id: "sn-2",
    notification_type: "CIRCULAR_MATCH",
    title: "3-way circular match found (93%)",
    body: "Gaurav → Kabir → Ananya → Gaurav is ready for review.",
    read_at: null,
    created_at: "5h ago",
    href: "/discover",
  },
  {
    id: "sn-3",
    notification_type: "MISSION_UPDATE",
    title: "Task moved to Review",
    body: "Meera moved 'Animate hero circular swap visualizer' to Review.",
    read_at: "read",
    created_at: "1d ago",
    href: "/missions",
  },
];

function getReadIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(READ_STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

function saveReadIds(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    const current = getReadIds();
    for (const id of ids) current.add(id);
    localStorage.setItem(READ_STORAGE_KEY, JSON.stringify([...current]));
  } catch {
    // Ignore storage errors
  }
}

function applyStoredReads(list: NotifItem[]): NotifItem[] {
  const readSet = getReadIds();
  return list.map((n) => (n.read_at || !readSet.has(n.id) ? n : { ...n, read_at: "read" }));
}

function resolveNotificationHref(n: NotifItem): string {
  if (n.href) return n.href;
  if (n.payload?.href && n.payload.href.startsWith("/")) return n.payload.href;
  switch (n.notification_type) {
    case "EXCHANGE_REQUEST":
    case "EXCHANGE_UPDATE":
      return "/exchanges";
    case "CIRCULAR_MATCH":
    case "MATCH":
      return "/discover";
    case "MISSION_UPDATE":
    case "TASK_ASSIGNED":
      return "/missions";
    case "MESSAGE":
      return "/messages";
    case "CREDIT_UPDATE":
    case "CREDIT_RECEIVED":
      return "/wallet";
    case "ESCROW_UPDATE":
    case "OPPORTUNITY_UPDATE":
      return "/opportunities";
    case "WORKSPACE_UPDATE":
      return "/workspaces";
    default:
      return "/dashboard";
  }
}

export function NotificationsBell() {
  const router = useRouter();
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
      setItems(applyStoredReads(SAMPLE_NOTIFS));
      return;
    }

    supabase
      .from("notifications")
      .select("id, notification_type, title, body, read_at, created_at, payload")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20)
      .then(({ data }) => {
        if (data && data.length > 0) setItems(data as NotifItem[]);
        else setItems([]);
      });

    const channel = supabase
      .channel(`notifs-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const incoming = payload.new as NotifItem;
          setItems((prev) => (prev.some((p) => p.id === incoming.id) ? prev : [incoming, ...prev]));
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` },
        (payload) => {
          const updated = payload.new as NotifItem;
          setItems((prev) => prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [supabase, user]);

  const unreadCount = items.filter((n) => !n.read_at).length;

  const markAllRead = async () => {
    const nowIso = new Date().toISOString();
    const prevSnapshot = items;
    if (!user) saveReadIds(items.map((n) => n.id));
    setItems((prev) => prev.map((n) => ({ ...n, read_at: n.read_at ?? nowIso })));
    if (supabase && user) {
      const { error } = await supabase
        .from("notifications")
        .update({ read_at: nowIso })
        .eq("user_id", user.id)
        .is("read_at", null);
      if (error) setItems(prevSnapshot);
    }
  };

  const handleOpenNotification = async (n: NotifItem) => {
    const nowIso = new Date().toISOString();
    if (!user) saveReadIds([n.id]);
    setItems((prev) =>
      prev.map((item) => (item.id === n.id ? { ...item, read_at: item.read_at ?? nowIso } : item)),
    );
    setOpen(false);
    if (supabase && user && !n.read_at) {
      await supabase
        .from("notifications")
        .update({ read_at: nowIso })
        .eq("id", n.id)
        .eq("user_id", user.id);
    }
    router.push(resolveNotificationHref(n));
  };

  const iconFor = (type: string) => {
    if (type === "EXCHANGE_REQUEST" || type === "EXCHANGE_UPDATE") return Repeat2;
    if (type === "MESSAGE") return MessageSquare;
    if (type === "CREDIT_RECEIVED" || type === "CREDIT_UPDATE") return Coins;
    if (type === "ESCROW_UPDATE") return ShieldCheck;
    if (type === "OPPORTUNITY_UPDATE") return Briefcase;
    if (type === "WORKSPACE_UPDATE") return Building2;
    return Sparkles;
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer shrink-0"
        style={{
          borderColor: "var(--border-default)",
          backgroundColor: "var(--bg-surface-elevated)",
          color: "var(--text-primary)",
        }}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        title="Notifications"
      >
        <Bell className="h-3.5 w-3.5" strokeWidth={1.9} />
        {unreadCount > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
            style={{ backgroundColor: "var(--accent)" }}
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
            transition={{ duration: 0.2, ease: EASE_LUXURY }}
            className="surface-card fixed left-4 right-4 top-16 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2.5 sm:w-80 overflow-hidden rounded-2xl z-[60]"
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                  Action Center
                </span>
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] uppercase tracking-wider"
                  style={{
                    backgroundColor: "var(--bg-surface-elevated)",
                    color: user ? "#10b981" : "var(--text-muted)",
                  }}
                >
                  {user ? "Live" : "Preview"}
                </span>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void markAllRead()}
                  className="inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                  style={{ color: "var(--accent-text)" }}
                >
                  <CheckCheck className="h-3 w-3" /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  You&apos;re all caught up.
                </p>
              ) : (
                items.map((n) => {
                  const Icon = iconFor(n.notification_type);
                  const unread = !n.read_at;
                  return (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => void handleOpenNotification(n)}
                      className="group flex w-full items-start gap-3 border-b px-4 py-3.5 text-left transition-colors cursor-pointer hover:bg-[var(--bg-hover)]"
                      style={{
                        borderColor: "var(--border-subtle)",
                        backgroundColor: unread ? "var(--accent-glow)" : "transparent",
                      }}
                    >
                      <div
                        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-surface-elevated)",
                          color: "var(--accent)",
                        }}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                            {n.title}
                          </p>
                          {unread && (
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: "var(--accent)" }}
                            />
                          )}
                        </div>
                        {n.body && (
                          <p className="mt-0.5 text-[11px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                            {n.body}
                          </p>
                        )}
                        <p className="mt-1 text-[10px]" style={{ color: "var(--text-muted)" }}>
                          {n.created_at.includes("T")
                            ? new Date(n.created_at).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                              })
                            : n.created_at}
                        </p>
                      </div>
                      <ChevronRight
                        className="mt-2 h-3.5 w-3.5 shrink-0 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100"
                        style={{ color: "var(--text-primary)" }}
                      />
                    </button>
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
