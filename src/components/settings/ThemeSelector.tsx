import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { ThemePreference } from "../../schemas/settings.schema";
import { Card } from "../common/Card";

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();

  const choices: { value: ThemePreference; label: string; desc: string; icon: typeof Sun }[] = [
    { value: "light", label: "Light Mode", desc: "High-contrast daylight surface", icon: Sun },
    { value: "dark", label: "Dark Mode", desc: "Low-glare cybersecurity console", icon: Moon },
    {
      value: "system",
      label: "System Default",
      desc: "Matches your OS appearance",
      icon: Monitor,
    },
  ];

  return (
    <Card padding="md" className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">Interface Theme</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Choose light, dark, or operating system synchronized mode.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {choices.map(({ value, label, desc, icon: Icon }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              aria-pressed={active}
              className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                active
                  ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-blue-500"
                  : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  active ? "text-blue-600 dark:text-blue-400" : "text-slate-500"
                }`}
                aria-hidden="true"
              />
              <p className="mt-2 text-xs font-semibold text-slate-900 dark:text-white">{label}</p>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{desc}</p>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
