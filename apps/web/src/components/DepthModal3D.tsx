"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

/**
 * Portaled 3D Zoom-Tilt Pop-Out Modal.
 * Swings smoothly forward out of Z-depth (rotateX 14deg, scale 0.88 -> flat).
 */
export function DepthModal3D({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="perspective-1200 fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={
              reduced
                ? { opacity: 0, scale: 0.96 }
                : { opacity: 0, scale: 0.86, rotateX: 16, y: 26 }
            }
            animate={
              reduced
                ? { opacity: 1, scale: 1 }
                : { opacity: 1, scale: 1, rotateX: 0, y: 0 }
            }
            exit={
              reduced
                ? { opacity: 0, scale: 0.96 }
                : { opacity: 0, scale: 0.88, rotateX: -12, y: 18 }
            }
            transition={{ type: "spring", stiffness: 300, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="depth-card-3d relative w-full max-w-lg rounded-3xl border p-6"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--depth-edge)",
            }}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {title}
              </h3>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:bg-[var(--bg-hover)]"
                style={{ borderColor: "var(--border-subtle)", color: "var(--text-secondary)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
