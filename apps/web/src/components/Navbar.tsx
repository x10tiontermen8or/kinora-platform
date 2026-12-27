"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { BRAND } from "@kinora/config";
import { Briefcase, Compass, LayoutDashboard, Layers, LogOut, MessageSquare, Repeat2, Sparkles, User, Wallet } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { CommandPalette } from "./CommandPalette";
import { NotificationsBell } from "./NotificationsBell";
import { SoundToggle } from "./SoundToggle";
import { ThemeSwitcher } from "./ThemeSwitcher";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/exchanges", label: "Exchanges", icon: Repeat2 },
  { href: "/missions", label: "Missions", icon: Layers },
  { href: "/opportunities", label: "Opps", icon: Briefcase },
  { href: "/messages", label: "Chat", icon: MessageSquare },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/profile", label: "Profile", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, profile, walletBalance, openAuth, signOut } = useAuth();
  const initials = (profile?.full_name || user?.email || "U")
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-white/10 bg-[#080C16]/75 px-3 py-2 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45)]">
        {/* Brand mark */}
        <Link href="/" className="flex items-center gap-2.5 pl-2 pr-3 group">
          <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-sky-400 shadow-[0_0_20px_rgba(139,92,246,0.45)] transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-3.5 w-3.5 text-white" strokeWidth={2.2} />
          </span>
          <span className="text-sm font-semibold tracking-[0.14em] text-white">
            {BRAND.name}
          </span>
        </Link>

        {/* Floating pill nav */}
        <nav className="hidden md:flex items-center gap-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap shrink-0 rounded-full px-3 lg:px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active ? "text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-white/10 border border-white/10"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <item.icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Right action */}
        <div className="flex items-center gap-1.5 shrink-0">
          <CommandPalette />
          <SoundToggle />
          <ThemeSwitcher />
          <NotificationsBell />
          {user ? (
            <>
              <Link
                href="/wallet"
                className="hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1.5 text-[11px] font-medium text-violet-200 hover:bg-violet-500/20 transition-colors tabular-nums"
              >
                {walletBalance ?? 100} cr
              </Link>
              <Link
                href="/profile"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-sky-400 text-[11px] font-semibold text-white shrink-0"
                title={profile?.full_name || user.email || "Profile"}
              >
                {initials}
              </Link>
              <button
                onClick={() => signOut()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-slate-400 hover:text-white hover:border-white/20 transition-colors cursor-pointer shrink-0"
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <button
              onClick={() => openAuth("signin")}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#05070D] transition-all hover:bg-violet-100 hover:shadow-[0_0_20px_rgba(167,139,250,0.45)] cursor-pointer"
            >
              Sign in
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile nav strip */}
      <nav className="mx-auto mt-2 flex max-w-md items-center justify-around rounded-full border border-white/10 bg-[#080C16]/85 px-2 py-1.5 backdrop-blur-xl md:hidden">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full p-2 transition-colors ${
                active ? "bg-white/12 text-violet-300" : "text-slate-400"
              }`}
              aria-label={item.label}
            >
              <item.icon className="h-4 w-4" />
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
