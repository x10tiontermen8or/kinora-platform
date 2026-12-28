import React from "react";
import Link from "next/link";
import { BRAND } from "@kinora/config";
import { Sparkles } from "lucide-react";

const LINKS = [
  { href: "/discover", label: "Discover" },
  { href: "/exchanges", label: "Exchanges" },
  { href: "/missions", label: "Missions" },
  { href: "/community", label: "Community" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/settings", label: "Settings" },
];

export function SiteFooter() {
  return (
    <footer
      className="border-t py-10"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-surface)",
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 items-center justify-center rounded-lg"
            style={{ backgroundColor: "var(--accent)", color: "#FFFFFF" }}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.14em]" style={{ color: "var(--text-primary)" }}>
              {BRAND.name}
            </p>
            <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
              Press <kbd className="font-mono">⌘K</kbd> to search · <kbd className="font-mono">?</kbd> for shortcuts
            </p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs transition-colors hover:text-[var(--accent-text)]"
              style={{ color: "var(--text-secondary)" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
