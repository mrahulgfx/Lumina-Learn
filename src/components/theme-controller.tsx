"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

export function ThemeController() {
  const { state } = useStore();
  const prefs = state.preferences;

  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      const systemDark = window.matchMedia("(prefers-color-scheme: dark)")
        .matches;
      const isDark =
        prefs.theme === "system" ? systemDark : prefs.theme === "dark";
      root.classList.toggle("dark", isDark);
      root.classList.toggle("light", !isDark);
    };
    applyTheme();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (prefs.theme === "system") {
      mq.addEventListener("change", applyTheme);
      return () => mq.removeEventListener("change", applyTheme);
    }
  }, [prefs.theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.accent = prefs.accent;
    root.dataset.density = prefs.density;
    root.dataset.animations = String(prefs.animations);
  }, [prefs.accent, prefs.density, prefs.animations]);

  return null;
}
