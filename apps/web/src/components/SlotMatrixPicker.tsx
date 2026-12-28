"use client";

import React, { useRef, useState } from "react";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"] as const;
const BANDS = ["MORNING", "AFTERNOON", "EVENING"] as const;

/** #9 Interactive Draggable Paint-Grid Availability Slot Matrix. */
export function SlotMatrixPicker({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (next: string[]) => void;
}) {
  const paintingRef = useRef<"ADD" | "REMOVE" | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const toggleCell = (key: string, forceMode?: "ADD" | "REMOVE") => {
    const has = selected.includes(key);
    const mode = forceMode ?? (has ? "REMOVE" : "ADD");
    if (mode === "ADD" && !has) onChange([...selected, key]);
    if (mode === "REMOVE" && has) onChange(selected.filter((x) => x !== key));
  };

  return (
    <div
      className="select-none space-y-2"
      onPointerUp={() => {
        paintingRef.current = null;
      }}
      onPointerLeave={() => {
        paintingRef.current = null;
        setHovered(null);
      }}
    >
      <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
        Click or drag to paint your weekly free slots ({selected.length} active)
        {hovered ? ` · ${hovered.replace("-", " ")}` : ""}
      </p>
      <div className="overflow-x-auto">
        <div className="grid grid-cols-8 gap-1.5 min-w-[340px]">
          <div />
          {DAYS.map((d) => (
            <div key={d} className="text-center text-[9px] font-semibold" style={{ color: "var(--text-muted)" }}>
              {d}
            </div>
          ))}
          {BANDS.map((b) => (
            <React.Fragment key={b}>
              <div className="flex items-center text-[9px] font-medium" style={{ color: "var(--text-secondary)" }}>
                {b.slice(0, 3)}
              </div>
              {DAYS.map((d) => {
                const key = `${d}-${b}`;
                const active = selected.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-label={`${d} ${b}`}
                    aria-pressed={active}
                    onPointerDown={() => {
                      const mode = active ? "REMOVE" : "ADD";
                      paintingRef.current = mode;
                      toggleCell(key, mode);
                    }}
                    onPointerEnter={() => {
                      setHovered(key);
                      if (paintingRef.current) toggleCell(key, paintingRef.current);
                    }}
                    className="h-7 rounded-md border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--card-hover-border)" : "var(--bg-surface-elevated)",
                      borderColor: active ? "var(--card-hover-border)" : "var(--border-subtle)",
                    }}
                  />
                );
              })}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
