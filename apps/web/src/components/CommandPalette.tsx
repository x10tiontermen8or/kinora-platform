"use client";

import React, { useEffect, useMemo, useState } from "react";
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
  Wallet,
} from "lucide-react";
import { EASE_LUXURY } from "./MotionPrimitives";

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
  { id: "opps", label: "Opportunities Board", hint: "Paid sprints & partnerships", href: "/opportunities", icon: Briefcase },
  { id: "messages", label: "Messages", hint: "Realtime member chat", href: "/messages", icon: MessageSquare },
  { id: "wallet", label: "Credits & Ledger", hint: "Balance & immutable history", href: "/wallet", icon: Wallet },
  { id: "profile", label: "Profile & SkillGraph", hint: "Edit skills & bio", href: "/profile", icon: User },
  { id: "portfolio", label: "Public Proof Portfolio", hint: "Shareable /u/gaurav résumé", href: "/u/gaurav", icon: Sparkles },
];

export function CommandPalette() {
  const router = useRouter();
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
        setActiveIdx(0);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCommands;
    return allCommands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
  }, [query, allCommands]);

  const run = (item: CommandItem) => {
    setOpen(false);
    if (item.action) item.action();
    else if (item.href) router.push(item.href);
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setQuery("");
          setActiveIdx(0);
        }}
        className="hidden lg:inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] transition-colors cursor-pointer shrink-0"
        style={{
          backgroundColor: "var(--bg-surface-elevated)",
          borderColor: "var(--border-default)",
          color: "var(--text-secondary)",
        }}
        title="Open command palette"
      >
        <Search className="h-3 w-3" />
        <span>Search</span>
        <kbd
          className="rounded px-1.5 py-0.5 text-[9px] font-mono"
          style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-primary)" }}
        >
          ⌘K
        </kbd>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: EASE_LUXURY }}
              className="surface-card w-full max-w-lg overflow-hidden rounded-2xl"
            >
              <div
                className="flex items-center gap-3 border-b px-4 py-3.5"
                style={{ borderColor: "var(--border-subtle)" }}
              >
                <Search className="h-4 w-4 shrink-0" style={{ color: "var(--text-muted)" }} />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIdx(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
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
                  placeholder="Jump to a screen or toggle theme..."
                  className="flex-1 bg-transparent text-sm outline-none"
                  style={{ color: "var(--text-primary)" }}
                />
                <kbd
                  className="rounded px-1.5 py-0.5 text-[10px] font-mono"
                  style={{ backgroundColor: "var(--bg-hover)", color: "var(--text-muted)" }}
                >
                  ESC
                </kbd>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="py-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
                    No matching commands.
                  </p>
                ) : (
                  filtered.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => run(item)}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer"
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
                          <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                            {item.label}
                          </p>
                          <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                            {item.hint}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
