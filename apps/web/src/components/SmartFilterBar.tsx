"use client";

import React from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

/**
 * #12 Airbnb-style sticky horizontal Smart Filter Bar with active count badge + 1-click clear.
 */
export function SmartFilterBar<T extends string>({
  options,
  active,
  layoutId,
  onSelect,
  onReset,
}: {
  options: readonly T[];
  active: T;
  layoutId: string;
  onSelect: (val: T) => void;
  onReset?: () => void;
}) {
  const isFiltered = active !== options[0];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
      <div className="flex items-center gap-1.5">
        {options.map((opt) => {
          const isActive = active === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onSelect(opt)}
              className="relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer"
              style={{ color: isActive ? "#FFFFFF" : "var(--text-secondary)" }}
            >
              {isActive && (
                <motion.span
                  layoutId={layoutId}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              )}
              <span className="relative z-10 capitalize">{opt.toLowerCase()}</span>
            </button>
          );
        })}
      </div>

      {isFiltered && onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold cursor-pointer hover:bg-[var(--bg-hover)]"
          style={{ borderColor: "var(--card-hover-border)", color: "var(--text-primary)" }}
        >
          <X className="h-2.5 w-2.5" /> Clear (1)
        </button>
      )}
    </div>
  );
}
