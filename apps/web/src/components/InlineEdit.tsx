"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Pencil } from "lucide-react";

/**
 * #17 Notion-style Inline Editing.
 * Click to edit directly, Enter to save, Esc to revert, shows brief saved checkmark.
 */
export function InlineEdit({
  value,
  onSave,
  className = "",
  ariaLabel = "Edit text",
  disabled = false,
}: {
  value: string;
  onSave: (next: string) => void | Promise<void>;
  className?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [savedFlash, setSavedFlash] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = async () => {
    const clean = draft.trim();
    setEditing(false);
    if (!clean || clean === value) {
      setDraft(value);
      return;
    }
    await onSave(clean);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1600);
  };

  if (editing && !disabled) {
    return (
      <input
        ref={inputRef}
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => void commit()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            void commit();
          } else if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
        className={`w-full rounded-lg border px-2 py-0.5 outline-none ${className}`}
        style={{
          borderColor: "var(--accent)",
          backgroundColor: "var(--bg-input)",
          color: "var(--text-primary)",
        }}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setEditing(true)}
      title={disabled ? undefined : "Click to edit inline"}
      className={`group inline-flex items-center gap-1.5 rounded-lg px-1 -mx-1 text-left transition-colors hover:bg-[var(--bg-hover)] disabled:cursor-default ${className}`}
      style={{ color: "var(--text-primary)" }}
    >
      <span>{value}</span>
      {savedFlash ? (
        <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
      ) : (
        !disabled && (
          <Pencil
            className="h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-60"
            style={{ color: "var(--text-muted)" }}
          />
        )
      )}
    </button>
  );
}
