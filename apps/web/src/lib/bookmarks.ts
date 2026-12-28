"use client";

import { useCallback, useEffect, useState } from "react";

export type BookmarkKind = "builder" | "mission" | "opportunity";

export interface BookmarkItem {
  id: string;
  kind: BookmarkKind;
  title: string;
  href: string;
  savedAt: string;
}

const STORAGE_KEY = "kinora-bookmarks-v1";

function readBookmarks(): BookmarkItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as BookmarkItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useBookmarks() {
  const [items, setItems] = useState<BookmarkItem[]>([]);

  useEffect(() => {
    setItems(readBookmarks());
  }, []);

  const toggle = useCallback((item: Omit<BookmarkItem, "savedAt">) => {
    setItems((prev) => {
      const exists = prev.some((x) => x.id === item.id && x.kind === item.kind);
      const next = exists
        ? prev.filter((x) => !(x.id === item.id && x.kind === item.kind))
        : [{ ...item, savedAt: new Date().toISOString() }, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const isSaved = useCallback(
    (id: string, kind: BookmarkKind) => items.some((x) => x.id === id && x.kind === kind),
    [items],
  );

  return { items, toggle, isSaved };
}
