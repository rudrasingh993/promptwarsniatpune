import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { ThemePreference } from "../../schemas/settings.schema";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();

  const options: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className="inline-flex items-center rounded-lg border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#EFECE4] dark:bg-[#1E201B] p-0.5"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => setTheme(value)}
            aria-label={`Switch theme to ${label}`}
            aria-pressed={active}
            title={`${label} theme`}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              active
                ? "bg-white dark:bg-[#161714] text-[#141413] dark:text-[#F4F1EA] shadow-xs"
                : "text-[#5C5A52] dark:text-[#A3A093] hover:text-[#141413] dark:hover:text-[#F4F1EA]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
