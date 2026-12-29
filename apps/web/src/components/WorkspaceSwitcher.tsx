"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, Layers, User } from "lucide-react";

const SPACES = [
  { id: "personal", label: "Personal", href: "/dashboard", icon: User },
  { id: "missions", label: "Team", href: "/missions", icon: Layers },
  { id: "studio", label: "Paid", href: "/opportunities", icon: Briefcase },
] as const;

/** Arc-style quick workspace context switcher for the desktop rail. */
export function WorkspaceSwitcher({ collapsed }: { collapsed: boolean }) {
  const [active, setActive] = useState<(typeof SPACES)[number]["id"]>("personal");

  if (collapsed) {
    return (
      <div className="mb-3 flex flex-col gap-1">
        {SPACES.map((s) => (
          <Link
            key={s.id}
            href={s.href}
            title={`${s.label} workspace`}
            onClick={() => setActive(s.id)}
            className="flex h-8 w-full items-center justify-center rounded-xl border transition-colors"
            style={{
              borderColor: active === s.id ? "var(--accent)" : "transparent",
              backgroundColor: active === s.id ? "var(--accent-soft)" : "transparent",
              color: active === s.id ? "var(--accent)" : "var(--text-muted)",
            }}
          >
            <s.icon className="h-3.5 w-3.5" />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div
      className="mb-3 grid grid-cols-3 gap-0.5 rounded-xl border p-0.5"
      style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
      role="tablist"
      aria-label="Workspace mode"
    >
      {SPACES.map((s) => {
        const isOn = active === s.id;
        return (
          <Link
            key={s.id}
            href={s.href}
            onClick={() => setActive(s.id)}
            className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[10px] font-semibold transition-colors"
            style={{
              backgroundColor: isOn ? "var(--bg-surface-elevated)" : "transparent",
              color: isOn ? "var(--text-primary)" : "var(--text-muted)",
            }}
          >
            <s.icon className="h-3 w-3" />
            <span>{s.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
