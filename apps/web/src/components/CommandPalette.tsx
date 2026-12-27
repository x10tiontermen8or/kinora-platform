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
  User,
  Wallet,
} from "lucide-react";
import { EASE_LUXURY } from "./MotionPrimitives";

interface CommandItem {
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: React.ElementType;
}

const COMMANDS: CommandItem[] = [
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
    if (!q) return COMMANDS;
    return COMMANDS.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q),
    );
  }, [query]);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          setQuery("");
          setActiveIdx(0);
        }}
        className="hidden lg:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-slate-400 hover:border-white/20 hover:text-slate-200 transition-colors cursor-pointer shrink-0"
        title="Open command palette"
      >
        <Search className="h-3 w-3" />
        <span>Search</span>
        <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-mono text-slate-300">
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
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/70 px-4 pt-[14vh] backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: -14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
              className="glass-panel w-full max-w-lg overflow-hidden rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.75)]"
            >
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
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
                      go(filtered[activeIdx].href);
                    }
                  }}
                  placeholder="Jump to a screen or action..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
                />
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                  ESC
                </kbd>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {filtered.length === 0 ? (
                  <p className="py-8 text-center text-xs text-slate-500">No matching commands.</p>
                ) : (
                  filtered.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeIdx;
                    return (
                      <button
                        key={item.id}
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => go(item.href)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          active ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                          <Icon className="h-3.5 w-3.5 text-violet-300" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-white">{item.label}</p>
                          <p className="text-[11px] text-slate-400">{item.hint}</p>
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
