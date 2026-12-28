"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Building2, CheckCircle2, Database, Lock } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { CardSkeleton } from "@/components/Skeletons";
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

export default function WorkspacesPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [hubs, setHubs] = useState<WorkspaceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [requested, setRequested] = useState<string[]>([]);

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
    setLoading(false);
    if (err) {
      setError(`Could not load workspaces: ${err.message}`);
      return;
    }
    setHubs((data ?? []) as WorkspaceRow[]);
  }, [supabase]);

  useEffect(() => {
    void load();
  }, [load]);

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
          {hubs.map((h) => {
            const joined = requested.includes(h.id);
            return (
              <div
                key={h.id}
                className="surface-card rounded-2xl p-5 flex items-center justify-between gap-4"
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
                  onClick={() => {
                    setRequested((p) => (p.includes(h.id) ? p : [...p, h.id]));
                    toast(`Access request sent for ${h.name}!`, "success");
                  }}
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
            );
          })}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          toast(`Created workspace request for "${name.trim()}"!`, "success");
          setName("");
        }}
        className="surface-card rounded-2xl p-6 max-w-xl space-y-3"
      >
        <h3 className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          <Building2 className="h-4 w-4" style={{ color: "var(--accent)" }} />
          Launch a private workspace for your college or startup
        </h3>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. NIT Surathkal Robotics Club"
          className="w-full rounded-xl border px-3.5 py-2.5 text-xs outline-none focus:border-[var(--accent)]"
          style={{
            borderColor: "var(--border-default)",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-primary)",
          }}
        />
        <Button type="submit">Request workspace</Button>
      </form>
    </AppShell>
  );
}
