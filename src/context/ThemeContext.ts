import { createContext } from "react";
import type { ThemePreference } from "../schemas/settings.schema";

export type FontScale = "sm" | "md" | "lg";

export interface ThemeContextValue {
  theme: ThemePreference;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemePreference) => void;
  cycleTheme: () => void;
  fontScale: FontScale;
  setFontScale: (scale: FontScale) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
