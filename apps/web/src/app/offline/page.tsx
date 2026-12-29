import Link from "next/link";
import { WifiOff } from "lucide-react";

export default function OfflinePage() {
  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center p-6 text-center"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      <div className="surface-card max-w-md rounded-3xl p-8 space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent)" }}>
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">You&apos;re offline</h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          KINORA saved your app shell locally so cached pages stay readable. Reconnect to sync messages, credits, and live sessions.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="rounded-full px-5 py-2.5 text-xs font-semibold text-white"
            style={{ backgroundColor: "#FF6600" }}
          >
            Open home
          </Link>
          <Link
            href="/discover"
            className="rounded-full border px-5 py-2.5 text-xs font-medium"
            style={{ borderColor: "var(--border-default)", color: "var(--text-primary)" }}
          >
            Retry Discover
          </Link>
        </div>
      </div>
    </main>
  );
}
