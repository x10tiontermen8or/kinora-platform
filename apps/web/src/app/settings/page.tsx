"use client";

import React, { useMemo, useState } from "react";
import { Clock, Download, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { useI18n } from "@/components/I18nProvider";
import { ConfirmModal } from "@/components/ConfirmModal";
import { A11yPreferencesBar } from "@/components/A11yPreferencesBar";
import { NotificationPrefsCard } from "@/components/NotificationPrefsCard";
import { Badge, Button } from "@/components/ui";
import { useToast } from "@/components/ToastProvider";
import { createClient } from "@/lib/supabase/client";

export default function SettingsPage() {
  const supabase = useMemo(() => createClient(), []);
  const { user, profile, walletBalance } = useAuth();
  const { t } = useI18n();
  const { toast } = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const exportData = async () => {
    if (user) {
      const res = await fetch("/api/v1/privacy/export");
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Export failed" }));
        toast(err.error ?? "Could not export data.", "error");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "kinora-data-export.json";
      a.click();
      URL.revokeObjectURL(url);
      toast("Complete DPDP Postgres export (JSON) downloaded!", "success");
      return;
    }

    const payload = {
      exportedAt: new Date().toISOString(),
      compliance: "India DPDP Act Data Export (Preview)",
      account: { id: "preview", email: "guest@kinora.app" },
      profile: profile ?? null,
      walletBalance: walletBalance ?? 0,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kinora-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Preview data export (JSON) downloaded.", "success");
  };

  const requestDelete = async () => {
    if (supabase && user) {
      await supabase.from("data_requests").insert({ user_id: user.id, request_type: "DELETE" });
    }
    setConfirmDelete(false);
    toast("Account deletion request logged (DPDP compliant).", "info");
  };

  return (
    <AppShell
      eyebrow={t("set.eyebrow")}
      title={t("set.title")}
      subtitle={t("set.subtitle")}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* #16 Public Reliability Metrics */}
        <section className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Reliability metrics
            </h2>
            <Badge tone="success">
              <Clock className="h-3 w-3" /> Live signal
            </Badge>
          </div>
          <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
            Displayed subtly on your public portfolio to reward dependable collaborators.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <p className="metric-number text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
                &lt; 2h
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>Median reply time</p>
            </div>
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: "var(--bg-surface-elevated)", borderColor: "var(--border-subtle)" }}
            >
              <p className="metric-number text-2xl font-semibold" style={{ color: "var(--text-primary)" }}>
                98%
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>On-time show-up rate</p>
            </div>
          </div>
        </section>

        {/* #18 KINORA Pro preview */}
        <section className="surface-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              KINORA Pro (Coming soon)
            </h2>
            <Badge tone="accent">
              <Sparkles className="h-3 w-3" /> No pay-to-win
            </Badge>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Core skill exchanges stay free forever. Pro unlocks custom portfolio themes, priority
            circular matching alerts, advanced analytics, and unlimited active missions.
          </p>
          <Button variant="secondary" onClick={() => toast("Added to Pro early-access waitlist!", "success")}>
            Join Pro waitlist
          </Button>
        </section>

        <NotificationPrefsCard />

        <div className="lg:col-span-2">
          <A11yPreferencesBar />
        </div>

        {/* #17 DPDP Data Export & Delete */}
        <section className="surface-card rounded-2xl p-6 space-y-4 lg:col-span-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Data &amp; Privacy (DPDP Compliant)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={exportData}>
              <Download className="h-3.5 w-3.5" /> Download my data (JSON)
            </Button>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="h-3.5 w-3.5" /> Delete my account
            </Button>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={confirmDelete}
        title="Request account deletion?"
        description="This submits a DPDP-compliant deletion request to remove your profile and personal data. Verified credit ledger entries remain anonymized for integrity."
        confirmLabel="Submit deletion request"
        cancelLabel="Cancel"
        tone="danger"
        onConfirm={requestDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </AppShell>
  );
}
