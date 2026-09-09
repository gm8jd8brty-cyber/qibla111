import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "qibla_saved";

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function useSavedMosques() {
  const [saved, setSaved] = useState(readSaved);

  useEffect(() => {
    const handler = () => setSaved(readSaved());
    window.addEventListener("qibla-saved-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("qibla-saved-changed", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const toggle = useCallback((id) => {
    const current = readSaved();
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next);
    window.dispatchEvent(new Event("qibla-saved-changed"));
  }, []);

  const isSaved = useCallback((id) => saved.includes(id), [saved]);

  return { saved, toggle, isSaved };
}