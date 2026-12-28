"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ExternalLink, GitPullRequest } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ProofRow {
  id: string;
  provider: string;
  artifact_url: string;
  verified_title: string | null;
  verified_status: string | null;
  verified_at: string;
}

export function DeliverableGallery({ userId }: { userId?: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [rows, setRows] = useState<ProofRow[]>([]);

  useEffect(() => {
    if (!supabase) return;
    let q = supabase
      .from("proof_verifications")
      .select("id, provider, artifact_url, verified_title, verified_status, verified_at")
      .order("verified_at", { ascending: false })
      .limit(6);
    if (userId) q = q.eq("user_id", userId);
    q.then(({ data }) => {
      if (data) setRows(data as ProofRow[]);
    });
  }, [supabase, userId]);

  if (rows.length === 0) return null;

  return (
    <section className="surface-card rounded-2xl p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        <GitPullRequest className="h-4 w-4 text-emerald-500" />
        Verified Deliverable Gallery
      </h3>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {rows.map((r) => (
          <a
            key={r.id}
            href={r.artifact_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-start justify-between gap-2 rounded-xl border p-3 transition-colors hover:border-[var(--accent)]"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-surface-elevated)",
            }}
          >
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-semibold text-emerald-500">
                <CheckCircle2 className="h-3 w-3 shrink-0" />
                {r.provider.replace("_", " ")} · {r.verified_status ?? "VERIFIED"}
              </p>
              <p className="mt-1 truncate text-xs font-medium" style={{ color: "var(--text-primary)" }}>
                {r.verified_title ?? r.artifact_url}
              </p>
            </div>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: "var(--text-muted)" }} />
          </a>
        ))}
      </div>
    </section>
  );
}
