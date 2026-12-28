"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRightLeft, CheckCircle2, ExternalLink, Inbox, Loader2, XCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";
import { Badge, ErrorBanner } from "./ui";

interface AppRow {
  id: string;
  opportunity_id: string;
  applicant_id: string;
  pitch: string;
  portfolio_path: string | null;
  status: string;
  created_at: string;
  opportunities: {
    title: string;
    budget_label: string;
    owner_id: string | null;
  } | null;
}

export function OpportunityApplicantsPanel({ onConverted }: { onConverted?: () => void }) {
  const supabase = useMemo(() => createClient(), []);
  const { user, openAuth } = useAuth();
  const { toast } = useToast();
  const [rows, setRows] = useState<AppRow[]>([]);
  const [names, setNames] = useState<Record<string, { full_name: string; username: string }>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!supabase || !user) {
      setRows([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("opportunity_applications")
      .select("id, opportunity_id, applicant_id, pitch, portfolio_path, status, created_at, opportunities(title, budget_label, owner_id)")
      .order("created_at", { ascending: false });

    if (err) {
      setLoading(false);
      setError(`Could not load applications: ${err.message}`);
      return;
    }
    const owned = ((data ?? []) as unknown as AppRow[]).filter(
      (r) => r.opportunities?.owner_id === user.id,
    );
    setRows(owned);

    const ids = Array.from(new Set(owned.map((r) => r.applicant_id)));
    if (ids.length > 0) {
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, full_name, username")
        .in("id", ids);
      const map: Record<string, { full_name: string; username: string }> = {};
      for (const p of profs ?? []) {
        map[p.id] = { full_name: p.full_name, username: p.username };
      }
      setNames(map);
    }
    setLoading(false);
  }, [supabase, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const setStatus = async (id: string, status: "SHORTLISTED" | "DECLINED") => {
    if (!supabase) return;
    setBusyId(id);
    const { error: rpcErr } = await supabase.rpc("update_opportunity_application_status", {
      p_application_id: id,
      p_status: status,
    });
    setBusyId(null);
    if (rpcErr) {
      toast(rpcErr.message, "error");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    toast(`Applicant marked ${status.toLowerCase()}.`, "success");
  };

  const convertToEscrow = async (row: AppRow) => {
    if (!supabase) return;
    setBusyId(row.id);
    const { error: rpcErr } = await supabase.rpc("convert_application_to_escrow", {
      p_application_id: row.id,
      p_idempotency_key: `app-escrow-${row.id}`,
    });
    setBusyId(null);
    if (rpcErr) {
      toast(rpcErr.message, "error");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status: "ACCEPTED" } : r)));
    toast("Converted to a 2-milestone Paid Escrow project!", "success");
    onConverted?.();
  };

  if (!user) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-3">
        <Inbox className="mx-auto h-6 w-6" style={{ color: "var(--accent)" }} />
        <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
          Sign in to manage applicants on your posted gigs &amp; services.
        </p>
        <button
          type="button"
          onClick={() => openAuth("signin")}
          className="rounded-full px-5 py-2 text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
        >
          Sign in
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} onRetry={load} />}
      {loading ? (
        <div className="surface-card rounded-2xl p-8 text-center text-xs" style={{ color: "var(--text-muted)" }}>
          Loading incoming applications…
        </div>
      ) : rows.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-1.5">
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            No incoming applicants yet.
          </p>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            When builders apply to a listing you published, shortlist them here or convert directly into a 2-milestone escrow contract.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => {
            const person = names[r.applicant_id];
            const busy = busyId === r.id;
            return (
              <div key={r.id} className="surface-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                        {person ? `${person.full_name} (@${person.username})` : "Applicant"}
                      </span>
                      <Badge tone={r.status === "ACCEPTED" ? "success" : r.status === "DECLINED" ? "warning" : "accent"}>
                        {r.status}
                      </Badge>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                      For: <strong>{r.opportunities?.title ?? "Listing"}</strong> · {r.opportunities?.budget_label}
                    </p>
                  </div>
                  {r.portfolio_path && (
                    <Link
                      href={r.portfolio_path}
                      className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                      style={{ color: "var(--accent-text)" }}
                    >
                      <ExternalLink className="h-3 w-3" /> Proof Portfolio
                    </Link>
                  )}
                </div>

                {r.pitch && (
                  <p
                    className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
                    style={{
                      borderColor: "var(--border-subtle)",
                      backgroundColor: "var(--bg-surface-elevated)",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {r.pitch}
                  </p>
                )}

                {r.status !== "ACCEPTED" && r.status !== "DECLINED" && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void convertToEscrow(r)}
                      className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                      style={{ backgroundColor: "var(--btn-primary-bg)", color: "var(--btn-primary-text)" }}
                    >
                      {busy ? <Loader2 className="h-3 w-3 animate-spin" /> : <ArrowRightLeft className="h-3 w-3" />}
                      Convert to Escrow
                    </button>
                    {r.status !== "SHORTLISTED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void setStatus(r.id, "SHORTLISTED")}
                        className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-50"
                        style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Shortlist
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void setStatus(r.id, "DECLINED")}
                      className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium text-rose-500 border-rose-500/35 hover:bg-rose-500/10 cursor-pointer disabled:opacity-50"
                    >
                      <XCircle className="h-3 w-3" /> Decline
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
