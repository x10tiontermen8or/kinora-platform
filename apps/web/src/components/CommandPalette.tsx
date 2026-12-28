"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Clock,
  Compass,
  Globe,
  LayoutDashboard,
  Layers,
  MessageSquare,
  Repeat2,
  Search,
  Send,
  Shield,
  Sparkles,
  SunMoon,
  User,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  section: "Recent" | "Quick Actions" | "Navigate";
  href?: string;
  action?: () => void;
  icon: React.ElementType;
}

const RECENTS_KEY = "kinora-cmd-recents";

const ROUTES: CommandItem[] = [
  { id: "dash", label: "Command Dashboard", hint: "KPIs, demand chart & activity", section: "Navigate", href: "/dashboard", icon: LayoutDashboard },
  { id: "discover", label: "SmartMatch Discovery", hint: "Find complementary builders", section: "Navigate", href: "/discover", icon: Compass },
  { id: "exchanges", label: "Exchange Hub", hint: "Direct, credit & 3-way swaps", section: "Navigate", href: "/exchanges", icon: Repeat2 },
  { id: "missions", label: "Missions Workspace", hint: "Drag-and-drop Kanban & deliverables", section: "Navigate", href: "/missions", icon: Layers },
  { id: "community", label: "Community & Growth", hint: "Chapters, Skill Drops & invites", section: "Navigate", href: "/community", icon: Users },
  { id: "feed", label: "Proof Feed", hint: "Upvoted shipped work & PRs", section: "Navigate", href: "/feed", icon: Sparkles },
  { id: "bounties", label: "Sponsored Bounties", hint: "Funded hack pools & team rewards", section: "Navigate", href: "/bounties", icon: Briefcase },
  { id: "workspaces", label: "Private Workspaces", hint: "Colleges, clubs & startup hubs", section: "Navigate", href: "/workspaces", icon: LayoutDashboard },
  { id: "opps", label: "Opportunities Board", hint: "Paid sprints, Escrow & Owner Inbox", section: "Navigate", href: "/opportunities", icon: Briefcase },
  { id: "messages", label: "Messages", hint: "Realtime member chat", section: "Navigate", href: "/messages", icon: MessageSquare },
  { id: "wallet", label: "Credits & Ledger", hint: "Balance & immutable history", section: "Navigate", href: "/wallet", icon: Wallet },
  { id: "profile", label: "Profile & SkillGraph", hint: "Edit skills & bio", section: "Navigate", href: "/profile", icon: User },
  { id: "portfolio", label: "Public Proof Portfolio", hint: "Shareable proof heatmap résumé", section: "Navigate", href: "/u/gaurav", icon: Sparkles },
  { id: "admin", label: "Admin Ops Console", hint: "Flags, reconciliation & disputes", section: "Navigate", href: "/admin", icon: Shield },
];

/** #10 Command Palette v2 — Recent history, quick actions, fuzzy match & full keyboard nav. */
export function CommandPalette() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENTS_KEY);
      if (raw) setRecentIds(JSON.parse(raw) as string[]);
    } catch {
      // Ignore storage error
    }
  }, []);

  const toggleTheme = () => {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("kinora-theme", next);
  };

  const quickActions: CommandItem[] = useMemo(
    () => [
      { id: "act-theme", label: "Toggle Light / Dark theme", hint: "Purple glow Light ↔ Orange glow Dark", section: "Quick Actions", action: toggleTheme, icon: SunMoon },
      { id: "act-room-quick", label: "Open Live Meeting Room", hint: "P2P video, reactions & whiteboard", section: "Quick Actions", href: "/exchanges/ex-2/room", icon: Video },
      { id: "act-tip", label: "Send Credits / Tip a Builder", hint: "Jump straight to Wallet transfer RPC", section: "Quick Actions", href: "/wallet", icon: Send },
      { id: "act-gig", label: "Offer Service / Post Paid Gig", hint: "Open Opportunities marketplace", section: "Quick Actions", href: "/opportunities", icon: Briefcase },
      { id: "act-settings", label: "DPDP Export & Privacy Settings", hint: "Download full Postgres JSON archive", section: "Quick Actions", href: "/settings", icon: Globe },
    ],
    [],
  );

  const allCommands = useMemo(() => [...quickActions, ...ROUTES], [quickActions]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIdx(0);
    inputRef.current?.blur();
  };

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (!next) {
            setQuery("");
            setActiveIdx(0);
          }
          return next;
        });
      } else if (e.key === "Escape" && open) {
        e.preventDefault();
        close();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (open && containerRef.current && !containerRef.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const raw = query.trim();
    const q = raw.toLowerCase();

    if (!q) {
      const recents = recentIds
        .map((id) => allCommands.find((c) => c.id === id))
        .filter((c): c is CommandItem => Boolean(c))
        .slice(0, 3)
        .map((c) => ({ ...c, section: "Recent" as const, icon: Clock }));
      const rest = allCommands.filter((c) => !recents.some((r) => r.id === c.id));
      return [...recents, ...rest];
    }

    const dynamic: CommandItem[] = [];
    if (q.startsWith("swap ")) {
      const target = raw.slice(5).trim();
      dynamic.push({
        id: "dyn-swap",
        label: `Find matches for "${target}"`,
        hint: "Zero-click jump straight to SmartMatch Discovery",
        section: "Quick Actions",
        href: `/discover?q=${encodeURIComponent(target)}`,
        icon: Compass,
      });
    } else if (q.startsWith("mission ")) {
      const title = raw.slice(8).trim();
      dynamic.push({
        id: "dyn-mission",
        label: `Open Missions to start "${title}"`,
        hint: "Zero-click jump to Missions Workspace",
        section: "Quick Actions",
        href: "/missions",
        icon: Layers,
      });
    }

    // Simple subsequence / substring fuzzy score
    const scored = allCommands
      .map((c) => {
        const hay = `${c.label} ${c.hint}`.toLowerCase();
        if (hay.includes(q)) return { c, score: hay.startsWith(q) ? 3 : 2 };
        let qi = 0;
        for (let i = 0; i < hay.length && qi < q.length; i++) {
          if (hay[i] === q[qi]) qi++;
        }
        return { c, score: qi === q.length ? 1 : 0 };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.c);

    return [...dynamic, ...scored];
  }, [query, allCommands, recentIds]);

  const run = (item: CommandItem) => {
    const nextRecents = [item.id, ...recentIds.filter((x) => x !== item.id)].slice(0, 4);
    setRecentIds(nextRecents);
    try {
      localStorage.setItem(RECENTS_KEY, JSON.stringify(nextRecents));
    } catch {
      // Ignore storage error
    }
    close();
    if (item.action) item.action();
    else if (item.href) router.push(item.href);
  };

  return (
    <div ref={containerRef} className="relative hidden lg:flex items-center justify-end shrink-0">
      <motion.div
        animate={{ width: open ? 380 : 114 }}
        transition={KINORA_SPRING}
        className="flex h-8 items-center gap-2 rounded-full border px-3 overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface-elevated)",
          borderColor: open ? "var(--card-hover-border)" : "var(--border-default)",
        }}
      >
        <Search className="h-3.5 w-3.5 shrink-0" style={{ color: open ? "var(--accent)" : "var(--text-secondary)" }} />
        {open ? (
          <>
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  close();
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.min(filtered.length - 1, i + 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setActiveIdx((i) => Math.max(0, i - 1));
                } else if (e.key === "Enter" && filtered[activeIdx]) {
                  e.preventDefault();
                  run(filtered[activeIdx]);
                }
              }}
              placeholder="Jump, type 'swap react', or run action..."
              className="flex-1 min-w-0 bg-transparent text-xs outline-none"
              style={{ color: "var(--text-primary)" }}
              aria-label="Quick search commands"
            />
            <button
              type="button"
              onClick={close}
              title="Close search (ESC)"
              aria-label="Close search"
              className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-mono font-semibold cursor-pointer transition-colors hover:bg-[var(--accent)] hover:text-white"
              style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-secondary)" }}
            >
              ESC
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex flex-1 items-center justify-between gap-2 text-[11px] cursor-pointer whitespace-nowrap"
            style={{ color: "var(--text-secondary)" }}
            title="Search or open command menu (⌘K)"
          >
            <span>Search</span>
            <kbd className="rounded px-1.5 py-0.5 text-[9px] font-mono" style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-primary)" }}>
              ⌘K
            </kbd>
          </button>
        )}
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Search results"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="surface-card absolute right-0 top-10 z-[80] w-[380px] overflow-hidden rounded-2xl border shadow-xl"
            style={{ borderColor: "var(--border-default)" }}
          >
            <div className="max-h-96 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIdx;
                  const showHeader = idx === 0 || filtered[idx - 1].section !== item.section;
                  return (
                    <React.Fragment key={`${item.section}-${item.id}`}>
                      {showHeader && (
                        <p className="px-3 pt-2 pb-1 text-[9px] font-semibold uppercase tracking-[0.16em]" style={{ color: "var(--text-muted)" }}>
                          {item.section}
                        </p>
                      )}
                      <button
                        type="button"
                        role="option"
                        aria-selected={active}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => run(item)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer"
                        style={{
                          backgroundColor: active ? "var(--card-hover-glow)" : "transparent",
                          color: "var(--text-primary)",
                        }}
                      >
                        <div
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                          style={{
                            borderColor: active ? "var(--card-hover-border)" : "var(--border-subtle)",
                            backgroundColor: "var(--bg-surface-elevated)",
                            color: "var(--accent)",
                          }}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                            {item.label}
                          </p>
                          <p className="text-[11px] truncate" style={{ color: "var(--text-secondary)" }}>
                            {item.hint}
                          </p>
                        </div>
                      </button>
                    </React.Fragment>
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
