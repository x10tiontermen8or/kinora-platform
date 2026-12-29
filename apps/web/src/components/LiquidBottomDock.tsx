"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

interface DockItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

/** Floating translucent Liquid Glass mobile navigation dock with spring layoutId detent pill. */
export function LiquidBottomDock({
  items,
  pathname,
  labelFor,
}: {
  items: DockItem[];
  pathname: string;
  labelFor: (item: { href: string; label: string }) => string;
}) {
  return (
    <nav
      className="fixed bottom-3 inset-x-3 z-40 flex lg:hidden items-center justify-between rounded-full border p-1.5 shadow-xl backdrop-blur-xl no-print"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-surface) 84%, transparent)",
        borderColor: "var(--border-default)",
      }}
      aria-label="Primary mobile navigation"
    >
      {items.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className="relative flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[10px] font-medium"
            style={{ color: active ? "#FFFFFF" : "var(--text-muted)" }}
          >
            {active && (
              <motion.span
                layoutId="liquid-dock-pill"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
            <item.icon className="relative h-4 w-4" strokeWidth={active ? 2.2 : 1.7} />
            <span className="relative">{labelFor(item)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
