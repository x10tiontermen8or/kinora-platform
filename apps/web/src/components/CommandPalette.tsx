"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Compass,
  LayoutDashboard,
  Layers,
  MessageSquare,
  Repeat2,
  Search,
  Sparkles,
  SunMoon,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  href?: string;
  action?: () => void;
  icon: React.ElementType;
}

const ROUTES: CommandItem[] = [
  { id: "dash", label: "Command Dashboard", hint: "KPIs, demand chart & activity", href: "/dashboard", icon: LayoutDashboard },
  { id: "discover", label: "SmartMatch Discovery", hint: "Find complementary builders", href: "/discover", icon: Compass },
  { id: "exchanges", label: "Exchange Hub", hint: "Direct, credit & 3-way swaps", href: "/exchanges", icon: Repeat2 },
  { id: "missions", label: "Missions Workspace", hint: "Team Kanban & deliverables", href: "/missions", icon: Layers },
  { id: "community", label: "Community & Growth", hint: "Chapters, Skill Drops & invites", href: "/community", icon: Users },
  { id: "feed", label: "Proof Feed", hint: "Upvoted shipped work & PRs", href: "/feed", icon: Sparkles },
  { id: "bounties", label: "Sponsored Bounties", hint: "Funded hack pools & team rewards", href: "/bounties", icon: Briefcase },
  { id: "workspaces", label: "Private Workspaces", hint: "Colleges, clubs & startup hubs", href: "/workspaces", icon: LayoutDashboard },
  { id: "opps", label: "Opportunities Board", hint: "Paid sprints & partnerships", href: "/opportunities", icon: Briefcase },
  { id: "messages", label: "Messages", hint: "Realtime member chat", href: "/messages", icon: MessageSquare },
  { id: "wallet", label: "Credits & Ledger", hint: "Balance & immutable history", href: "/wallet", icon: Wallet },
  { id: "profile", label: "Profile & SkillGraph", hint: "Edit skills & bio", href: "/profile", icon: User },
  { id: "portfolio", label: "Public Proof Portfolio", hint: "Shareable /u/gaurav résumé", href: "/u/gaurav", icon: Sparkles },
];

export function CommandPalette() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const toggleTheme = () => {
    const cur = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("kinora-theme", next);
  };

  const allCommands: CommandItem[] = useMemo(
    () => [
      ...ROUTES,
      { id: "theme", label: "Toggle Light / Dark theme", hint: "Switch active mode instantly", action: toggleTheme, icon: SunMoon },
    ],
    [],
  );

  const close = () => {
    setOpen(false);
    setQuery("");
    setActiveIdx(0);
    inputRef.current?.blur();
  };

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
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
      if (open && containerRef.current && !containerRef.current.contains(e.target as Node)) {
        close();
      }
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
    if (!q) return allCommands;

    const dynamic: CommandItem[] = [];
    if (q.startsWith("swap ")) {
      const target = raw.slice(5).trim();
      dynamic.push({
        id: "act-swap",
        label: `Find matches for "${target}"`,
        hint: "Zero-click jump straight to SmartMatch Discovery",
        href: `/discover?q=${encodeURIComponent(target)}`,
        icon: Compass,
      });
    } else if (q.startsWith("mission ")) {
      const title = raw.slice(8).trim();
      dynamic.push({
        id: "act-mission",
        label: `Open Missions to start "${title}"`,
        hint: "Zero-click jump to Missions Workspace",
        href: `/missions`,
        icon: Layers,
      });
    } else if (q.includes("room") || q.includes("meet") || q.includes("call")) {
      dynamic.push({
        id: "act-room",
        label: "Jump into Live Meeting Portal",
        hint: "Open /exchanges/ex-2/room with camera & whiteboard",
        href: "/exchanges/ex-2/room",
        icon: Repeat2,
      });
    }

    const staticHits = allCommands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
    return [...dynamic, ...staticHits];
  }, [query, allCommands]);

  const run = (item: CommandItem) => {
    close();
    if (item.action) item.action();
    else if (item.href) router.push(item.href);
  };

  return (
    <div ref={containerRef} className="relative hidden lg:flex items-center justify-end shrink-0">
      {/* Anchored on the right so it expands cleanly to the LEFT without shifting header icons */}
      <motion.div
        animate={{ width: open ? 360 : 114 }}
        transition={KINORA_SPRING}
        className="flex h-8 items-center gap-2 rounded-full border px-3 overflow-hidden"
        style={{
          backgroundColor: "var(--bg-surface-elevated)",
          borderColor: open ? "var(--accent)" : "var(--border-default)",
        }}
      >
        <Search
          className="h-3.5 w-3.5 shrink-0"
          style={{ color: open ? "var(--accent)" : "var(--text-secondary)" }}
        />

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
              placeholder="Jump to a screen or theme..."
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
              style={{
                backgroundColor: "var(--bg-hover)",
                color: "var(--text-secondary)",
              }}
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
            <kbd
              className="rounded px-1.5 py-0.5 text-[9px] font-mono"
              style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-primary)" }}
            >
              ⌘K
            </kbd>
          </button>
        )}
      </motion.div>

      {/* Dropdown anchored right beneath the expanded pill */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Search results"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="surface-card absolute right-0 top-10 z-[80] w-[360px] overflow-hidden rounded-2xl border shadow-xl"
            style={{ borderColor: "var(--border-default)" }}
          >
            <div className="max-h-80 overflow-y-auto p-1.5">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                  No matching commands.
                </p>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === activeIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setActiveIdx(idx)}
                      onClick={() => run(item)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active ? "var(--bg-hover)" : "transparent",
                        color: "var(--text-primary)",
                      }}
                    >
                      <div
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                        style={{
                          borderColor: "var(--border-subtle)",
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
