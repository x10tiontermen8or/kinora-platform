"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Compass,
  Flame,
  LayoutDashboard,
  Layers,
  MessageSquare,
  Repeat2,
  Settings,
  Shield,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { AmbientBackdrop } from "./MotionPrimitives";
import { useAuth } from "./AuthProvider";
import { useI18n } from "./I18nProvider";
import { Navbar } from "./Navbar";
import { PageTransition } from "./PageTransition";
import { useUnreadMessagesCount } from "@/lib/useUnreadMessages";

const SIDEBAR_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/exchanges", label: "Exchanges", icon: Repeat2 },
  { href: "/missions", label: "Missions", icon: Layers },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/community", label: "Community", icon: Users },
  { href: "/feed", label: "Proof Feed", icon: Flame },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

const ADMIN_ITEM = { href: "/admin", label: "Admin", icon: Shield };

const BOTTOM_ITEMS = SIDEBAR_ITEMS.slice(0, 5);

export function AppShell({
  eyebrow,
  title,
  subtitle,
  action,
  showPreviewBanner = false,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  showPreviewBanner?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, profile, openAuth } = useAuth();
  const { t } = useI18n();
  const unreadCount = useUnreadMessagesCount();
  const isAdmin = profile?.is_admin === true;
  const visibleSidebarItems = isAdmin ? [...SIDEBAR_ITEMS, ADMIN_ITEM] : SIDEBAR_ITEMS;
  const labelFor = (item: { href: string; label: string }) => {
    const key = `nav.${item.label.toLowerCase()}`;
    const translated = t(key);
    return translated === key ? item.label : translated;
  };

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}>
      <AmbientBackdrop />
      <Navbar showInlineNav={false} />

      <div className="mx-auto flex max-w-[1440px]">
        {/* Labeled desktop sidebar rail */}
        <aside
          className="hidden lg:flex w-56 shrink-0 flex-col gap-1 border-r px-3 py-6 sticky top-14 h-[calc(100vh-3.5rem)]"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {visibleSidebarItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active ? "var(--bg-surface-elevated)" : "transparent",
                  color: active ? "var(--text-primary)" : "var(--text-secondary)",
                  border: active ? "1px solid var(--border-subtle)" : "1px solid transparent",
                }}
              >
                <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span className="flex-1">{labelFor(item)}</span>
                {item.href === "/messages" && unreadCount > 0 && (
                  <span
                    className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white"
                    style={{ backgroundColor: "var(--accent)" }}
                  >
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </aside>

        {/* Main content canvas */}
        <main className="flex-1 min-w-0 px-4 pb-24 pt-7 md:px-8 md:pt-9 lg:pb-16">
          {showPreviewBanner && !user && (
            <div
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-xs"
              style={{
                backgroundColor: "var(--bg-surface-elevated)",
                borderColor: "var(--border-default)",
                color: "var(--text-secondary)",
              }}
            >
              <span>
                <strong style={{ color: "var(--text-primary)" }}>Preview mode:</strong> Showing
                sample workspace data until you sign in.
              </span>
              <button
                onClick={() => openAuth("signin")}
                className="rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                Sign in
              </button>
            </div>
          )}

          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              {eyebrow && (
                <p
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: "var(--accent-text)" }}
                >
                  {eyebrow}
                </p>
              )}
              <h1
                className="text-2xl font-semibold tracking-[-0.03em] md:text-4xl"
                style={{ color: "var(--text-primary)" }}
              >
                {title}
              </h1>
              {subtitle && (
                <p
                  className="mt-2 text-sm leading-relaxed md:text-[15px]"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {subtitle}
                </p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>

          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Labeled mobile/tablet 5-item bottom tab bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 flex lg:hidden items-center justify-around border-t px-1 py-1.5 backdrop-blur-md"
        style={{
          backgroundColor: "var(--bg-header)",
          borderColor: "var(--border-subtle)",
        }}
        aria-label="Primary mobile navigation"
      >
        {BOTTOM_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium"
              style={{
                color: active ? "var(--accent-text)" : "var(--text-muted)",
              }}
            >
              <item.icon className="h-4 w-4" strokeWidth={active ? 2.2 : 1.7} />
              <span>{labelFor(item)}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
