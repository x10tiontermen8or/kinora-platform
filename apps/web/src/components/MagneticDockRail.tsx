"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion } from "framer-motion";
import { Briefcase, Compass, Flame, LayoutDashboard, Layers, MessageSquare, Wallet } from "lucide-react";

const DOCK = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/missions", label: "Missions", icon: Layers },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/feed", label: "Feed", icon: Flame },
  { href: "/opportunities", label: "Gigs", icon: Briefcase },
  { href: "/wallet", label: "Wallet", icon: Wallet },
];

/** macOS/Arc-style desktop bottom magnetic icon dock portaled directly to body. */
export function MagneticDockRail() {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return createPortal(
    <div className="pointer-events-none fixed bottom-4 inset-x-0 z-[70] hidden xl:flex justify-center no-print">
      <nav
        aria-label="Quick dock"
        onMouseLeave={() => setHoverIdx(null)}
        className="pointer-events-auto flex items-end gap-1.5 rounded-full border px-3 py-2 shadow-2xl backdrop-blur-xl"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg-surface) 84%, transparent)",
          borderColor: "var(--border-default)",
        }}
      >
        {DOCK.map((item, idx) => {
          const dist = hoverIdx === null ? 99 : Math.abs(hoverIdx - idx);
          const scale = dist === 0 ? 1.38 : dist === 1 ? 1.18 : dist === 2 ? 1.06 : 1;
          return (
            <Link
              key={item.href}
              href={item.href}
              onMouseEnter={() => setHoverIdx(idx)}
              title={item.label}
              aria-label={item.label}
              className="group relative flex flex-col items-center"
            >
              <motion.span
                animate={{ scale, y: dist === 0 ? -6 : dist === 1 ? -2 : 0 }}
                transition={{ type: "spring", stiffness: 420, damping: 24 }}
                className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                style={{
                  backgroundColor: "var(--bg-surface-elevated)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <item.icon className="h-4 w-4" />
              </motion.span>
            </Link>
          );
        })}
      </nav>
    </div>,
    document.body,
  );
}
