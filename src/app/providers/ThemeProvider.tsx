import React, { useCallback, useEffect, useState } from "react";
import type { ThemePreference } from "../../schemas/settings.schema";
import { ThemeContext, type FontScale } from "../../context/ThemeContext";

const THEME_STORAGE_KEY = "privacyshield_theme";
const FONT_SCALE_STORAGE_KEY = "privacyshield_font_scale";

const FONT_SCALE_PX: Record<FontScale, string> = {
  sm: "15px",
  md: "16px",
  lg: "17px",
};

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): ThemePreference {
  try {
    const val = localStorage.getItem(THEME_STORAGE_KEY);
    if (val === "light" || val === "dark" || val === "system") {
      return val;
    }
  } catch {
    // Ignore storage access errors
  }
  return "system";
}

function getStoredFontScale(): FontScale {
  try {
    const val = localStorage.getItem(FONT_SCALE_STORAGE_KEY);
    if (val === "sm" || val === "md" || val === "lg") {
      return val;
    }
  } catch {
    // Ignore
  }
  return "md";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemePreference>(getStoredTheme);
  const [fontScale, setFontScaleState] = useState<FontScale>(getStoredFontScale);
  const [systemTheme, setSystemTheme] = useState<"light" | "dark">(getSystemTheme);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = (e: MediaQueryListEvent) => {
      setSystemTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  const resolvedTheme: "light" | "dark" = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [resolvedTheme]);

  useEffect(() => {
    document.documentElement.style.fontSize = FONT_SCALE_PX[fontScale];
  }, [fontScale]);

  const setTheme = useCallback((nextTheme: ThemePreference) => {
    setThemeState(nextTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Ignore
    }
  }, []);

  const setFontScale = useCallback((nextScale: FontScale) => {
    setFontScaleState(nextScale);
    try {
      localStorage.setItem(FONT_SCALE_STORAGE_KEY, nextScale);
    } catch {
      // Ignore
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light");
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider
      value={{ theme, resolvedTheme, setTheme, cycleTheme, fontScale, setFontScale }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
