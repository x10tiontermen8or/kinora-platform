"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { motion } from "framer-motion";

interface DockItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

/** Floating translucent Liquid Glass mobile navigation dock portaled directly to body. */
export function LiquidBottomDock({
  items,
  pathname,
  labelFor,
}: {
  items: DockItem[];
  pathname: string;
  labelFor: (item: { href: string; label: string }) => string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return createPortal(
    <nav
      className="fixed bottom-3 inset-x-3 z-[80] flex lg:hidden items-center justify-between rounded-full border p-1.5 shadow-xl backdrop-blur-xl no-print"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-surface) 88%, transparent)",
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
    </nav>,
    document.body,
  );
}
