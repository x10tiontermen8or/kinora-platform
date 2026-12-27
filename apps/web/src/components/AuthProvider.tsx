"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2, Lock, Mail, Sparkles, User as UserIcon, X } from "lucide-react";
import { BRAND } from "@kinora/config";
import { createClient } from "@/lib/supabase/client";
import { EASE_LUXURY } from "./MotionPrimitives";
import { OAuthButtons } from "./OAuthButtons";

export interface LiveProfile {
  id: string;
  username: string;
  full_name: string;
  bio: string | null;
  location: string | null;
  collaboration_mode: string;
  verified: boolean;
  is_admin?: boolean;
}

export interface LiveSkill {
  id: string;
  name: string;
  category: string;
}

interface AuthContextValue {
  user: User | null;
  profile: LiveProfile | null;
  skillsCatalog: LiveSkill[];
  walletBalance: number | null;
  loading: boolean;
  openAuth: (mode?: "signin" | "signup") => void;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  skillsCatalog: [],
  walletBalance: null,
  loading: false,
  openAuth: () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<LiveProfile | null>(null);
  const [skillsCatalog, setSkillsCatalog] = useState<LiveSkill[]>([]);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [referralCode, setReferralCode] = useState<string | null>(null);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get("ref");
      if (fromUrl) {
        const clean = fromUrl.trim().toUpperCase().slice(0, 32);
        localStorage.setItem("kinora-ref-code", clean);
        setReferralCode(clean);
      } else {
        const saved = localStorage.getItem("kinora-ref-code");
        if (saved) setReferralCode(saved);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const loadSkills = useCallback(async () => {
    if (!supabase) return;
    try {
      const cached = sessionStorage.getItem("kinora-skills-cache");
      if (cached) {
        const parsed = JSON.parse(cached) as LiveSkill[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSkillsCatalog(parsed);
          return;
        }
      }
    } catch {
      // Ignore cache read error
    }
    const { data } = await supabase
      .from("skills")
      .select("id, name, category")
      .order("category")
      .order("name");
    if (data) {
      setSkillsCatalog(data as LiveSkill[]);
      try {
        sessionStorage.setItem("kinora-skills-cache", JSON.stringify(data));
      } catch {
        // Ignore quota error
      }
    }
  }, [supabase]);

  const loadUserData = useCallback(
    async (uid: string) => {
      if (!supabase) return;
      const [{ data: prof }, { data: wallet }] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, username, full_name, bio, location, collaboration_mode, verified, is_admin")
          .eq("id", uid)
          .maybeSingle(),
        supabase.from("wallets").select("balance").eq("user_id", uid).maybeSingle(),
      ]);
      setProfile((prof as LiveProfile) ?? null);
      setWalletBalance(wallet ? Number(wallet.balance) : null);
    },
    [supabase],
  );

  const refreshProfile = useCallback(async () => {
    if (user) await loadUserData(user.id);
  }, [user, loadUserData]);

  useEffect(() => {
    loadSkills();
    if (!supabase) {
      setLoading(false);
      return;
    }
    supabase.auth.getUser().then(({ data }) => {
      const current = data.user ?? null;
      setUser(current);
      if (current) loadUserData(current.id);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) loadUserData(nextUser.id);
      else {
        setProfile(null);
        setWalletBalance(null);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [supabase, loadSkills, loadUserData]);

  const openAuth = useCallback((initialMode: "signin" | "signup" = "signin") => {
    setMode(initialMode);
    setError(null);
    setNotice(null);
    setModalOpen(true);
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setWalletBalance(null);
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setError("Supabase is not configured in .env.local.");
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);

    try {
      if (mode === "signup") {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() || email.split("@")[0] },
          },
        });
        if (signUpErr) throw signUpErr;
        if (data.session) {
          setModalOpen(false);
          setEmail("");
          setPassword("");
          setFullName("");
          router.push("/manifesto");
        } else {
          setNotice("Account created! Check your inbox to confirm your email, then sign in.");
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password });
        if (signInErr) throw signInErr;
        setModalOpen(false);
        setEmail("");
        setPassword("");
        router.push("/manifesto");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, skillsCatalog, walletBalance, loading, openAuth, signOut, refreshProfile }}
    >
      {children}

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              aria-label={mode === "signup" ? `Join ${BRAND.name}` : "Sign in"}
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease: EASE_LUXURY }}
              className="surface-card w-full max-w-sm rounded-3xl p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-xl"
                    style={{ backgroundColor: "var(--accent)", color: "#FFFFFF" }}
                  >
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                      {mode === "signup" ? `Join ${BRAND.name}` : "Welcome back"}
                    </h2>
                    <p className="text-[11px]" style={{ color: "var(--text-secondary)" }}>
                      {mode === "signup" ? "Get +100 starter credits on signup." : "Sign in to sync your SkillGraph."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full p-1.5 cursor-pointer"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="mt-5 grid grid-cols-2 gap-1 rounded-full border p-1"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-input)",
                }}
              >
                {(["signin", "signup"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setError(null);
                      setNotice(null);
                    }}
                    className="rounded-full py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    style={{
                      backgroundColor: mode === m ? "var(--bg-surface-elevated)" : "transparent",
                      color: mode === m ? "var(--text-primary)" : "var(--text-secondary)",
                    }}
                  >
                    {m === "signin" ? "Sign in" : "Create account"}
                  </button>
                ))}
              </div>

              {referralCode && (
                <p
                  className="mt-4 rounded-xl border px-3 py-2 text-[11px] font-medium"
                  style={{
                    borderColor: "rgba(16, 185, 129, 0.3)",
                    backgroundColor: "rgba(16, 185, 129, 0.08)",
                    color: "#10b981",
                  }}
                >
                  Invited with code <strong>{referralCode}</strong> — +25 bonus credits unlock after your first swap.
                </p>
              )}

              <div className="mt-4">
                <OAuthButtons onError={setError} />
              </div>

              <div className="mt-4 space-y-3">
                {mode === "signup" && (
                  <div className="relative">
                    <UserIcon
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full name"
                      className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--accent)]"
                      style={{
                        borderColor: "var(--border-default)",
                        backgroundColor: "var(--bg-input)",
                        color: "var(--text-primary)",
                      }}
                    />
                  </div>
                )}

                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-input)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>

                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <input
                    required
                    type="password"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    className="w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm outline-none focus:border-[var(--accent)]"
                    style={{
                      borderColor: "var(--border-default)",
                      backgroundColor: "var(--bg-input)",
                      color: "var(--text-primary)",
                    }}
                  />
                </div>
              </div>

              {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
              {notice && (
                <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                }}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {mode === "signup" ? "Create account" : "Sign in"}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthContext.Provider>
  );
}
