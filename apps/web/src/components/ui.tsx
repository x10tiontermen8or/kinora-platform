"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const base =
    "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] hover:opacity-95 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

  const styles: Record<ButtonVariant, React.CSSProperties> = {
    primary: {
      backgroundColor: "var(--btn-primary-bg)",
      color: "var(--btn-primary-text)",
    },
    secondary: {
      backgroundColor: "var(--bg-surface-elevated)",
      color: "var(--text-primary)",
      border: "1px solid var(--border-default)",
    },
    ghost: {
      backgroundColor: "transparent",
      color: "var(--text-secondary)",
    },
    danger: {
      backgroundColor: "rgba(244, 63, 94, 0.14)",
      color: "#f43f5e",
      border: "1px solid rgba(244, 63, 94, 0.35)",
    },
  };

  return <button className={`${base} ${className}`} style={styles[variant]} {...props} />;
}

export function Badge({
  children,
  tone = "default",
  className = "",
}: {
  children: React.ReactNode;
  tone?: "default" | "accent" | "success" | "warning";
  className?: string;
}) {
  const toneStyles: Record<string, React.CSSProperties> = {
    default: {
      backgroundColor: "var(--bg-surface-elevated)",
      color: "var(--text-secondary)",
      border: "1px solid var(--border-subtle)",
    },
    accent: {
      backgroundColor: "var(--accent-glow)",
      color: "var(--accent-text)",
      border: "1px solid var(--accent)",
    },
    success: {
      backgroundColor: "rgba(16, 185, 129, 0.12)",
      color: "#059669",
      border: "1px solid rgba(16, 185, 129, 0.3)",
    },
    warning: {
      backgroundColor: "rgba(245, 158, 11, 0.12)",
      color: "#b45309",
      border: "1px solid rgba(245, 158, 11, 0.3)",
    },
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${className}`}
      style={toneStyles[tone]}
    >
      {children}
    </span>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs"
      style={{
        backgroundColor: "rgba(244, 63, 94, 0.08)",
        borderColor: "rgba(244, 63, 94, 0.3)",
        color: "var(--text-primary)",
      }}
    >
      <span className="inline-flex items-center gap-2">
        <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="py-1 px-3 text-[11px]">
          <RotateCcw className="h-3 w-3" /> Retry
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
      <div
        className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border"
        style={{
          backgroundColor: "var(--bg-surface-elevated)",
          borderColor: "var(--border-subtle)",
          color: "var(--accent)",
        }}
      >
        {icon}
      </div>
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
