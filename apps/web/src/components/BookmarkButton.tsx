"use client";

import React from "react";
import { Bookmark } from "lucide-react";
import { type BookmarkKind, useBookmarks } from "@/lib/bookmarks";
import { useToast } from "./ToastProvider";

export function BookmarkButton({
  id,
  kind,
  title,
  href,
}: {
  id: string;
  kind: BookmarkKind;
  title: string;
  href: string;
}) {
  const { isSaved, toggle } = useBookmarks();
  const { toast } = useToast();
  const saved = isSaved(id, kind);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggle({ id, kind, title, href });
        toast(saved ? `Removed "${title}" from saved.` : `Saved "${title}" to shortlist.`, saved ? "info" : "success");
      }}
      aria-label={saved ? "Remove bookmark" : "Save bookmark"}
      title={saved ? "Saved in shortlist" : "Save to shortlist"}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border cursor-pointer transition-colors hover:bg-[var(--bg-hover)]"
      style={{
        borderColor: saved ? "var(--accent)" : "var(--border-subtle)",
        color: saved ? "var(--accent)" : "var(--text-muted)",
        backgroundColor: saved ? "var(--bg-surface-elevated)" : "transparent",
      }}
    >
      <Bookmark className="h-3.5 w-3.5" fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
