"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * #19 Smart Form UX — localStorage draft autosave hook so refreshing never loses unsaved input.
 */
export function useDraftState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        setValue(JSON.parse(raw) as T);
        setRestored(true);
      }
    } catch {
      // Ignore storage error
    }
  }, [key]);

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota error
    }
  }, [key, value]);

  const clearDraft = useCallback(() => {
    setValue(initialValue);
    setRestored(false);
    try {
      localStorage.removeItem(key);
    } catch {
      // Ignore storage error
    }
  }, [key, initialValue]);

  return { value, setValue, restored, clearDraft };
}
