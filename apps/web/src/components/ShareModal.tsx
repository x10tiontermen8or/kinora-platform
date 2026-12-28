"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageCircle,
  Send,
  Share2,
  X,
} from "lucide-react";
import { useToast } from "./ToastProvider";
import { KINORA_SPRING } from "@/lib/motion";

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title?: string;
  subtitle?: string;
  shareText?: string;
}

export function ShareModal({
  open,
  onClose,
  url,
  title = "Share link",
  subtitle = "Your link is ready. Copy it or share directly to your favorite apps.",
  shareText = "Join me on KINORA — swap skills directly, earn non-cash credits, and ship real proof-of-work missions.",
}: ShareModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast("Link copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast("Select the link above and press Ctrl+C to copy.", "info");
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title: "KINORA", text: shareText, url });
    } catch {
      // User dismissed native share sheet
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const targets = [
    {
      name: "WhatsApp",
      href: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      bg: "#25D366",
      fg: "#FFFFFF",
      icon: MessageCircle,
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      bg: "#111827",
      fg: "#FFFFFF",
      icon: () => <span className="text-sm font-bold leading-none">𝕏</span>,
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      bg: "#229ED9",
      fg: "#FFFFFF",
      icon: Send,
    },
    {
      name: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      bg: "#0A66C2",
      fg: "#FFFFFF",
      icon: () => <span className="text-xs font-bold leading-none">in</span>,
    },
    {
      name: "Email",
      href: `mailto:?subject=${encodeURIComponent("Join me on KINORA")}&body=${encodedText}%0A%0A${encodedUrl}`,
      bg: "var(--bg-surface-elevated)",
      fg: "var(--text-primary)",
      icon: Mail,
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-modal-title"
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={KINORA_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="surface-card w-full max-w-md rounded-2xl p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="share-modal-title"
                  className="text-base font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 cursor-pointer transition-opacity opacity-70 hover:opacity-100"
                style={{ color: "var(--text-secondary)" }}
                aria-label="Close share dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Ready status banner */}
            <div
              className="mt-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium"
              style={{
                backgroundColor: "rgba(16, 185, 129, 0.08)",
                borderColor: "rgba(16, 185, 129, 0.25)",
                color: "#10b981",
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Link generated and ready to share.</span>
            </div>

            {/* YouTube-style app share row */}
            <div className="mt-5 grid grid-cols-5 gap-2">
              {targets.map((target) => {
                const Icon = target.icon;
                return (
                  <a
                    key={target.name}
                    href={target.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center gap-1.5 rounded-xl py-2 transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center rounded-full border transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: target.bg,
                        color: target.fg,
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-[11px] font-medium" style={{ color: "var(--text-secondary)" }}>
                      {target.name}
                    </span>
                  </a>
                );
              })}
            </div>

            {/* Read-only URL box + Copy button */}
            <div
              className="mt-5 flex items-center gap-2 rounded-xl border p-1.5 pl-3"
              style={{
                backgroundColor: "var(--bg-input)",
                borderColor: "var(--border-default)",
              }}
            >
              <input
                type="text"
                readOnly
                value={url}
                onFocus={(e) => e.currentTarget.select()}
                className="flex-1 min-w-0 bg-transparent text-xs outline-none truncate"
                style={{ color: "var(--text-primary)" }}
                aria-label="Share URL"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: copied ? "#10b981" : "var(--btn-primary-bg)",
                  color: copied ? "#FFFFFF" : "var(--btn-primary-text)",
                }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            {canNativeShare && (
              <button
                type="button"
                onClick={nativeShare}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-medium cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
                style={{
                  borderColor: "var(--border-default)",
                  color: "var(--text-primary)",
                }}
              >
                <Share2 className="h-3.5 w-3.5" />
                Share via device apps
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
