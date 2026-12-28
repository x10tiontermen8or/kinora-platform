"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Compass,
  Flame,
  LayoutDashboard,
  Layers,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Repeat2,
  Settings,
  Shield,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { AmbientBackdrop } from "./MotionPrimitives";
import { useAuth } from "./AuthProvider";
import { DynamicTabTitle } from "./DynamicTabTitle";
import { useI18n } from "./I18nProvider";
import { KineticCursorGlow } from "./KineticCursorGlow";
import { Navbar } from "./Navbar";
import { OfflineBanner } from "./OfflineBanner";
import { OnboardingTour } from "./OnboardingTour";
import { PageTransition } from "./PageTransition";
import { QuickCreateFab } from "./QuickCreateFab";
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
const RAIL_KEY = "kinora-sidebar-collapsed";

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
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(RAIL_KEY) === "1");
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleRail = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(RAIL_KEY, next ? "1" : "0");
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const labelFor = (item: { href: string; label: string }) => {
    const key = `nav.${item.label.toLowerCase()}`;
    const translated = t(key);
    return translated === key ? item.label : translated;
  };

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}>
      {/* #18 Accessibility Skip-to-Content Link */}
      <a href="#kinora-main" className="skip-link">
        Skip to main content
      </a>

      <AmbientBackdrop />
      <KineticCursorGlow />
      <DynamicTabTitle />
      <OfflineBanner />
      <OnboardingTour />
      <Navbar showInlineNav={false} />

      <div className="mx-auto flex max-w-[1440px]">
        {/* #4 Collapsible Desktop Icon-Rail Sidebar (64px <-> 224px) */}
        <aside
          className={`hidden lg:flex shrink-0 flex-col justify-between border-r py-5 sticky top-14 h-[calc(100vh-3.5rem)] transition-[width] duration-200 ${
            collapsed ? "w-16 px-2" : "w-56 px-3"
          }`}
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex flex-col gap-1">
            {visibleSidebarItems.map((item) => {
              const active = pathname === item.href;
              const label = labelFor(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? label : undefined}
                  aria-label={label}
                  className={`relative flex items-center rounded-xl py-2 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] ${
                    collapsed ? "justify-center px-0" : "gap-3 px-3"
                  }`}
                  style={{
                    backgroundColor: active ? "var(--bg-surface-elevated)" : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                    border: active ? "1px solid var(--card-hover-border)" : "1px solid transparent",
                  }}
                >
                  <item.icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2.1 : 1.8} />
                  {!collapsed && <span className="flex-1 truncate">{label}</span>}
                  {item.href === "/messages" && unreadCount > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-white ${
                        collapsed ? "absolute -right-0.5 -top-0.5 text-[8px] px-1" : ""
                      }`}
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={toggleRail}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={`mt-4 flex items-center rounded-xl border py-2 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)] transition-colors ${
              collapsed ? "justify-center px-0" : "gap-2 px-3"
            }`}
            style={{
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
            }}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-3.5 w-3.5" />
                <span>Collapse rail</span>
              </>
            )}
          </button>
        </aside>

        {/* Main content canvas */}
        <main
          id="kinora-main"
          tabIndex={-1}
          className="flex-1 min-w-0 px-4 pb-28 pt-7 md:px-8 md:pt-9 lg:pb-16 outline-none"
        >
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
                className="fluid-title font-semibold"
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

      {/* #20 Mobile Quick-Create Speed-Dial FAB */}
      <QuickCreateFab />

      {/* Labeled mobile/tablet 5-item bottom tab bar */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 flex lg:hidden items-center justify-around border-t px-1 py-1.5 backdrop-blur-md no-print"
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
