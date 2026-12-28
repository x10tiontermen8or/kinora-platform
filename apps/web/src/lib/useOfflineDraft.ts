"use client";

import { useEffect, useState } from "react";

/**
 * Auto-saves unsent notes/messages to localStorage so drafts survive reloads and brief disconnects.
 */
export function useOfflineDraft(draftKey: string, initialValue = "") {
  const storageKey = `kinora-draft:${draftKey}`;
  const [value, setValue] = useState(initialValue);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null && saved.length > 0) {
        setValue(saved);
        setRestored(true);
      }
    } catch {
      // Ignore storage error
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      if (value) localStorage.setItem(storageKey, value);
      else localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage error
    }
  }, [storageKey, value]);

  const clearDraft = () => {
    setValue("");
    setRestored(false);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage error
    }
  };

  return { value, setValue, restored, clearDraft };
}
