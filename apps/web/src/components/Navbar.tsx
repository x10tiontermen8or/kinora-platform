"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND } from "@kinora/config";
import {
  Briefcase,
  Compass,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Repeat2,
  Settings,
  Shield,
  Sparkles,
  User,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { CommandPalette } from "./CommandPalette";
import { ConfirmModal } from "./ConfirmModal";
import { LanguageToggle } from "./I18nProvider";
import { NotificationsBell } from "./NotificationsBell";
import { SoundToggle } from "./SoundToggle";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { useToast } from "./ToastProvider";

const PRIMARY_NAV = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/exchanges", label: "Exchanges", icon: Repeat2 },
  { href: "/missions", label: "Missions", icon: Layers },
  { href: "/messages", label: "Messages", icon: MessageSquare },
];

const SECONDARY_NAV = [
  { href: "/community", label: "Community", icon: Users },
  { href: "/opportunities", label: "Opportunities", icon: Briefcase },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

export const ALL_NAV = [...PRIMARY_NAV, ...SECONDARY_NAV];

/** Clean single-row top header (no floating double-pill overlap in any viewport/theme). */
export function Navbar({ showInlineNav = true }: { showInlineNav?: boolean }) {
  const pathname = usePathname();
  const { user, profile, walletBalance, openAuth, signOut } = useAuth();
  const { toast } = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const isAdmin = profile?.is_admin === true;
  const drawerItems = isAdmin
    ? [...ALL_NAV, { href: "/admin", label: "Admin", icon: Shield }]
    : ALL_NAV;

  const confirmSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setLogoutOpen(false);
      toast("You have been signed out.", "info");
    } finally {
      setSigningOut(false);
    }
  };

  const initials = (profile?.full_name || user?.email || "U")
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <>
      <header
        className="sticky top-0 z-40 w-full h-14 border-b backdrop-blur-md"
        style={{
          backgroundColor: "var(--bg-header)",
          borderColor: "var(--border-subtle)",
        }}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-lg border cursor-pointer shrink-0"
              style={{
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
              aria-label="Open navigation menu"
              title="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg"
                style={{ backgroundColor: "var(--accent)", color: "#FFFFFF" }}
              >
                <Sparkles className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
              <span
                className="text-sm font-semibold tracking-[0.14em]"
                style={{ color: "var(--text-primary)" }}
              >
                {BRAND.name}
              </span>
            </Link>

            {showInlineNav && (
              <nav className="hidden lg:flex items-center gap-1 ml-4">
                {PRIMARY_NAV.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
                      style={{
                        backgroundColor: active ? "var(--bg-hover)" : "transparent",
                        color: active ? "var(--text-primary)" : "var(--text-secondary)",
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <CommandPalette />
            <LanguageToggle />
            <SoundToggle />
            <ThemeSwitcher />
            <NotificationsBell />
            {user ? (
              <>
                <Link
                  href="/wallet"
                  className="hidden sm:inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium tabular-nums whitespace-nowrap"
                  style={{
                    borderColor: "var(--border-default)",
                    color: "var(--text-primary)",
                    backgroundColor: "var(--bg-surface-elevated)",
                  }}
                >
                  {walletBalance ?? 100} cr
                </Link>
                <Link
                  href="/profile"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-semibold shrink-0"
                  style={{ backgroundColor: "var(--accent)", color: "#FFFFFF" }}
                  aria-label="Open profile"
                  title={profile?.full_name || user.email || "Profile"}
                >
                  {initials}
                </Link>
                <button
                  onClick={() => setLogoutOpen(true)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer shrink-0 hover:bg-[var(--bg-hover)] transition-colors"
                  style={{
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-secondary)",
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <button
                onClick={() => openAuth("signin")}
                className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90 cursor-pointer"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Secondary slide-out drawer for mobile/tablet */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
          >
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-64 border-r p-4 flex flex-col gap-1"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="mb-4 flex items-center justify-between px-2">
                <span className="text-sm font-semibold tracking-[0.14em]" style={{ color: "var(--text-primary)" }}>
                  {BRAND.name}
                </span>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: "var(--text-secondary)" }}
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {drawerItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium"
                    style={{
                      backgroundColor: active ? "var(--bg-hover)" : "transparent",
                      color: active ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={logoutOpen}
        title="Sign out of KINORA?"
        description="You can sign back in anytime with Google, GitHub, or email. Your credits, exchanges, and missions stay safely synced."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        tone="danger"
        loading={signingOut}
        onConfirm={confirmSignOut}
        onCancel={() => setLogoutOpen(false)}
      />
    </>
  );
}
