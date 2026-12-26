import { useEffect, useState } from "react";
import { apiEvents, getJson } from "../services/api";

const REFRESH_MS = 5000;

// Follows one of LISTS and re-renders when it changes. It refreshes right after this page saves
// something, and every few seconds to pick up what other people did.
// "items" is empty while loading and after an error.
export const useList = (path) => {
  const [result, setResult] = useState({ path: null, items: [], error: null });

  useEffect(() => {
    let isActive = true;
    let latest = 0; // Answers can arrive out of order, and only the newest one counts
    let shown = null;

    const refresh = async () => {
      latest += 1;
      const current = latest;
      const isNewest = () => isActive && current === latest;
      try {
        const items = await getJson(path);
        const text = JSON.stringify(items);
        if (!isNewest() || text === shown) return;
        shown = text;
        setResult({ path, items, error: null });
      } catch (error) {
        if (!isNewest()) return;
        console.error(`Error reading ${path}:`, error.message);
        shown = null;
        setResult({ path, items: [], error });
      }
    };
    const refreshIfVisible = () => {
      if (!document.hidden) refresh();
    };

    refresh();
    const timer = setInterval(refreshIfVisible, REFRESH_MS);
    apiEvents.addEventListener("saved", refresh);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      isActive = false;
      clearInterval(timer);
      apiEvents.removeEventListener("saved", refresh);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [path]);

  // Until the first answer for a new path arrives, "result" still belongs to the old one.
  if (result.path !== path) return { items: [], error: null, loading: true };
  return { items: result.items, error: result.error, loading: false };
};
