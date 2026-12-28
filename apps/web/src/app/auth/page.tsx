"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, Lock, Mail, Sparkles, User as UserIcon } from "lucide-react";
import { BRAND } from "@kinora/config";
import { createClient } from "@/lib/supabase/client";
import { AmbientBackdrop } from "@/components/MotionPrimitives";
import { OAuthButtons } from "@/components/OAuthButtons";

function AuthFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const errParam = searchParams.get("error");
    if (errParam) {
      setError(
        errParam === "oauth_callback_failed"
          ? "OAuth sign-in did not complete. Please try again or use email sign-in."
          : errParam,
      );
    }
  }, [searchParams]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName.trim() || email.split("@")[0] } },
        });
        if (err) throw err;
        if (data.session) router.push("/manifesto");
        else setNotice("Check your inbox to confirm your email, then sign in.");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        router.push("/manifesto");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="surface-card w-full max-w-sm rounded-3xl p-7">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs mb-6 transition-colors hover:opacity-80"
        style={{ color: "var(--text-secondary)" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back home
      </Link>

      <h2 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
        {mode === "signup" ? "Create your account" : "Welcome back"}
      </h2>
      <p className="mt-1 text-xs" style={{ color: "var(--text-secondary)" }}>
        {mode === "signup" ? "Free forever for core exchanges." : "Sign in to continue building."}
      </p>

      <div
        className="mt-5 grid grid-cols-2 gap-1 rounded-full border p-1"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-input)" }}
      >
        {(["signin", "signup"] as const).map((m) => (
          <button
            type="button"
            key={m}
            onClick={() => {
              setMode(m);
              setError(null);
              setNotice(null);
            }}
            className="rounded-full py-1.5 text-xs font-medium cursor-pointer transition-colors"
            style={{
              backgroundColor: mode === m ? "var(--bg-surface-elevated)" : "transparent",
              color: mode === m ? "var(--text-primary)" : "var(--text-secondary)",
            }}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <div className="mt-5">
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

      {error && <p className="mt-3 text-xs text-rose-500">{error}</p>}
      {notice && (
        <p className="mt-3 flex items-start gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5 text-xs text-emerald-500">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          {notice}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
        style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {mode === "signup" ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}

export default function AuthPage() {
  return (
    <div className="relative grid min-h-screen grid-cols-1 lg:grid-cols-12" style={{ backgroundColor: "var(--bg-canvas)" }}>
      <AmbientBackdrop />

      {/* Left branded showcase */}
      <div
        className="hidden lg:flex lg:col-span-6 flex-col justify-between border-r p-12"
        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
      >
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-sm font-semibold tracking-[0.14em]"
          style={{ color: "var(--text-primary)" }}
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: "var(--accent)", color: "#FFFFFF" }}
          >
            <Sparkles className="h-4 w-4" />
          </span>
          {BRAND.name}
        </Link>

        <div className="max-w-md">
          <h1
            className="text-4xl font-semibold leading-[1.1] tracking-[-0.035em]"
            style={{ color: "var(--text-primary)" }}
          >
            Build with people who fill your{" "}
            <span
              className="italic font-normal"
              style={{ color: "var(--accent-text)", fontFamily: "var(--font-serif), Georgia, serif" }}
            >
              missing
            </span>{" "}
            half.
          </h1>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            New accounts start with +100 non-cash credits in an immutable ledger, ready to book
            your first skill exchange or join a mission.
          </p>
        </div>

        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Direct swaps · 3-way circular loops · Verified proof portfolios
        </p>
      </div>

      {/* Right minimal form */}
      <div className="lg:col-span-6 flex items-center justify-center px-6 py-12">
        <Suspense fallback={<div className="text-xs" style={{ color: "var(--text-muted)" }}>Loading auth…</div>}>
          <AuthFormInner />
        </Suspense>
      </div>
    </div>
  );
}
