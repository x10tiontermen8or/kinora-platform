"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, CheckCircle2, Clock, Database, Loader2, Lock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { CardSkeleton } from "@/components/Skeletons";
import { OrigamiDrawer3D } from "@/components/OrigamiDrawer3D";
import { Badge, Button, ErrorBanner } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

interface WorkspaceRow {
  id: string;
  slug: string;
  name: string;
  kind: string;
  is_private: boolean;
}

interface WorkspaceRequestRow {
  id: string;
  workspace_id: string | null;
  requested_name: string | null;
  kind: string;
  request_type: "JOIN_ACCESS" | "CREATE_NEW";
  status: string;
  created_at: string;
}

export default function WorkspacesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, openAuth } = useAuth();
  const { toast } = useToast();
  const [hubs, setHubs] = useState<WorkspaceRow[]>([]);
  const [requests, setRequests] = useState<WorkspaceRequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [kind, setKind] = useState<"CAMPUS" | "STARTUP" | "GUILD">("CAMPUS");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await supabase
      .from("workspaces")
      .select("id, slug, name, kind, is_private")
      .order("name");
    if (err) {
      setLoading(false);
      setError(`Could not load workspaces: ${err.message}`);
      return;
    }
    setHubs((data ?? []) as WorkspaceRow[]);

    if (user) {
      const { data: reqData } = await supabase
        .from("workspace_requests")
        .select("id, workspace_id, requested_name, kind, request_type, status, created_at")
        .eq("requester_id", user.id)
        .order("created_at", { ascending: false });
      setRequests((reqData ?? []) as WorkspaceRequestRow[]);
    } else {
      setRequests([]);
    }
    setLoading(false);
  }, [supabase, user]);

  useEffect(() => {
    void load();
  }, [load]);

  const joinedIds = useMemo(
    () => new Set(requests.filter((r) => r.request_type === "JOIN_ACCESS" && r.workspace_id).map((r) => r.workspace_id!)),
    [requests],
  );

  const createRequests = useMemo(
    () => requests.filter((r) => r.request_type === "CREATE_NEW"),
    [requests],
  );

  const requestJoin = async (hub: WorkspaceRow) => {
    if (!supabase) return;
    if (!user) {
      openAuth("signin");
      return;
    }
    const { data, error: insErr } = await supabase
      .from("workspace_requests")
      .insert({
        requester_id: user.id,
        workspace_id: hub.id,
        requested_name: hub.name,
        kind: hub.kind,
        request_type: "JOIN_ACCESS",
      })
      .select("id, workspace_id, requested_name, kind, request_type, status, created_at")
      .single();

    if (insErr) {
      toast(insErr.message, "error");
      return;
    }
    setRequests((prev) => [data as WorkspaceRequestRow, ...prev]);
    toast(`Access request saved for ${hub.name}!`, "success");
  };

  const requestNew = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (!user) {
      openAuth("signin");
      return;
    }
    if (!name.trim()) return;
    setSaving(true);
    const { data, error: insErr } = await supabase
      .from("workspace_requests")
      .insert({
        requester_id: user.id,
        requested_name: name.trim(),
        kind,
        request_type: "CREATE_NEW",
      })
      .select("id, workspace_id, requested_name, kind, request_type, status, created_at")
      .single();
    setSaving(false);

    if (insErr) {
      toast(insErr.message, "error");
      return;
    }
    setRequests((prev) => [data as WorkspaceRequestRow, ...prev]);
    toast(`Workspace request "${name.trim()}" saved to database!`, "success");
    setName("");
  };

  return (
    <AppShell
      eyebrow="Private Workspaces · B2B"
      title="Dedicated hubs for colleges, clubs & startups."
      subtitle="Run private skill-swap cohorts, track mentor hours, and verify student/team deliverables inside one branded portal."
      action={
        <div className="flex items-center gap-2">
          <Badge tone="success">
            <Database className="h-3 w-3" /> Live
          </Badge>
          <Badge tone="accent">
            <Lock className="h-3 w-3" /> Cohort Beta
          </Badge>
        </div>
      }
    >
      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} onRetry={load} />
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-8">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-8">
          {hubs.map((h, idx) => {
            const joined = joinedIds.has(h.id);
            return (
              <OrigamiDrawer3D key={h.id} delay={idx * 0.05}>
              <div
                className="surface-card depth-card-3d rounded-2xl p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <Badge>{h.kind}</Badge>
                  <h2 className="mt-2 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                    {h.name}
                  </h2>
                  <p className="mt-0.5 text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
                    kinora.app/w/{h.slug}
                  </p>
                </div>
                <Button
                  variant={joined ? "secondary" : "primary"}
                  disabled={joined}
                  onClick={() => requestJoin(h)}
                >
                  {joined ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Requested
                    </>
                  ) : (
                    "Request access"
                  )}
                </Button>
              </div>
              </OrigamiDrawer3D>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={requestNew}
          className="surface-card rounded-2xl p-6 lg:col-span-7 space-y-3"
        >
          <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Building2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Launch a private workspace for your college or startup
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. NIT Surathkal Robotics Club"
              className="sm:col-span-2 rounded-xl border px-3.5 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            />
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as "CAMPUS" | "STARTUP" | "GUILD")}
              className="rounded-xl border px-3 py-2.5 text-xs outline-none"
              style={{
                borderColor: "var(--border-default)",
                backgroundColor: "var(--bg-input)",
                color: "var(--text-primary)",
              }}
            >
              <option value="CAMPUS">Campus</option>
              <option value="STARTUP">Startup</option>
              <option value="GUILD">Guild</option>
            </select>
          </div>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Request workspace
          </Button>
        </form>

        <div className="surface-card rounded-2xl p-6 lg:col-span-5 space-y-3">
          <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            <Clock className="h-4 w-4" style={{ color: "var(--accent)" }} />
            Your launch requests ({createRequests.length})
          </h3>
          {createRequests.length === 0 ? (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {user
                ? "No new workspace requests submitted yet."
                : "Sign in to view and track your workspace requests."}
            </p>
          ) : (
            <div className="space-y-2">
              {createRequests.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                  style={{
                    borderColor: "var(--border-subtle)",
                    backgroundColor: "var(--bg-surface-elevated)",
                  }}
                >
                  <div>
                    <p className="font-medium" style={{ color: "var(--text-primary)" }}>
                      {r.requested_name}
                    </p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                      {r.kind} · {new Date(r.created_at).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                    </p>
                  </div>
                  <Badge tone="accent">{r.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
