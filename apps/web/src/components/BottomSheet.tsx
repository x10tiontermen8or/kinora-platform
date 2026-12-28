"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { X } from "lucide-react";
import { KINORA_SPRING } from "@/lib/motion";

/**
 * #2 Fluid Mobile Draggable Bottom Sheet (native swipe-down dismiss on < md,
 * centered spring dialog on >= md). Rendered via portal to avoid backdrop-filter traps.
 */
export function BottomSheet({
  open,
  title,
  subtitle,
  onClose,
  maxWidthClass = "max-w-lg",
  children,
}: {
  open: boolean;
  title?: string;
  subtitle?: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 500) {
      onClose();
    }
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 backdrop-blur-sm md:items-center md:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title ?? "Panel"}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 64 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 64 }}
            transition={KINORA_SPRING}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.04, bottom: 0.4 }}
            onDragEnd={onDragEnd}
            className={`surface-card relative w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-t-3xl md:rounded-2xl p-6 pb-8 md:pb-6`}
          >
            {/* Mobile drag handle */}
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full md:hidden" style={{ backgroundColor: "var(--border-default)" }} />

            {(title || subtitle) && (
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  {title && (
                    <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                      {title}
                    </h3>
                  )}
                  {subtitle && (
                    <p className="mt-0.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={onClose}
                  className="rounded-full p-1.5 cursor-pointer hover:bg-[var(--bg-hover)]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
