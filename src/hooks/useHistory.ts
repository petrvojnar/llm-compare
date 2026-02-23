"use client";

import { useState, useEffect, useCallback } from "react";
import type { HistoryItem } from "@/types";

const STORAGE_KEY = "llm-compare-history";
const MAX_ITEMS = 30;

export function useHistory() {
  const [items, setItems] = useState<HistoryItem[]>([]);

  // Načtení z localStorage při mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      // localStorage nedostupný nebo poškozená data
    }
  }, []);

  const save = useCallback((item: HistoryItem) => {
    setItems((prev) => {
      const next = [item, ...prev].slice(0, MAX_ITEMS);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // localStorage plný
      }
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // noop
    }
  }, []);

  return { items, save, clear };
}
