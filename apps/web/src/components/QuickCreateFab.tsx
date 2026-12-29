"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Coins, Layers, Plus, Repeat2, X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

const ACTIONS = [
  { href: "/discover", label: "Propose Swap", icon: Repeat2 },
  { href: "/missions", label: "New Mission", icon: Layers },
  { href: "/wallet", label: "Send Credits", icon: Coins },
  { href: "/opportunities", label: "Offer Service", icon: Briefcase },
];

/** Thumb-zone Quick-Create floating speed-dial FAB on mobile/tablet, portaled to body. */
export function QuickCreateFab() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return createPortal(
    <div className="fixed bottom-20 right-4 z-[85] flex flex-col items-end gap-2 lg:hidden no-print">
      <AnimatePresence>
        {open &&
          ACTIONS.map((item, idx) => (
            <motion.div
              key={item.href}
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ ...KINORA_SPRING, delay: (ACTIONS.length - idx - 1) * 0.03 }}
            >
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="surface-card inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold shadow-lg"
                style={{ color: "var(--text-primary)" }}
              >
                <span>{item.label}</span>
                <item.icon className="h-3.5 w-3.5" style={{ color: "var(--accent)" }} />
              </Link>
            </motion.div>
          ))}
      </AnimatePresence>

      <motion.button
        type="button"
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close quick actions" : "Open quick actions"}
        aria-expanded={open}
        className="flex h-12 w-12 items-center justify-center rounded-full shadow-xl cursor-pointer"
        style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
      >
        {open ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
      </motion.button>
    </div>,
    document.body,
  );
}
