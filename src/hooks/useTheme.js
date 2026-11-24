import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "qibla-theme";

export const THEMES = ["system", "light", "dark"];

// هل يفضّل نظام التشغيل (أندرويد) الوضع الداكن؟
function prefersDark() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// تحويل الوضع المختار إلى وضع فعلي (فاتح أو داكن)
export function resolveTheme(theme) {
  if (theme === "system") return prefersDark() ? "dark" : "light";
  return theme === "dark" ? "dark" : "light";
}

// بلا تفضيل محفوظ: يتبع التطبيق نظام التشغيل، مع إمكانية تثبيت فاتح أو داكن
export function readTheme() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (THEMES.includes(stored)) return stored;
  } catch {
    // التخزين المحلي غير متاح
  }
  return "system";
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", resolveTheme(theme) === "dark");
}

export default function useTheme() {
  const [theme, setThemeState] = useState(readTheme);

  // تطبيق الوضع وحفظ التفضيل المختار
  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // التخزين المحلي غير متاح
    }
  }, [theme]);

  // متابعة تغيّر وضع النظام أثناء تشغيل التطبيق (أندرويد)
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => applyTheme(theme);
    query.addEventListener("change", handleChange);
    return () => query.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = useCallback((mode) => {
    setThemeState(THEMES.includes(mode) ? mode : "system");
  }, []);

  // تبديل سريع بين فاتح وداكن (يحوّل وضع النظام إلى تفضيل صريح)
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (resolveTheme(prev) === "dark" ? "light" : "dark"));
  }, []);

  return { theme, resolvedTheme: resolveTheme(theme), setTheme, toggleTheme };
}