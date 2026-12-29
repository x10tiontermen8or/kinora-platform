"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  fallbackTitle?: string;
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
}

/** Lightweight React ErrorBoundary so heavy canvases or charts cannot crash a whole route. */
export class SafeWidgetBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("Widget boundary caught error:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="surface-card flex flex-col items-center justify-center gap-2 rounded-2xl p-6 text-center text-xs"
          style={{ color: "var(--text-secondary)" }}
        >
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <p className="font-medium" style={{ color: "var(--text-primary)" }}>
            {this.props.fallbackTitle ?? "This widget hit a display snag"}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-hover)]"
            style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
          >
            <RotateCcw className="h-3 w-3" /> Retry widget
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
