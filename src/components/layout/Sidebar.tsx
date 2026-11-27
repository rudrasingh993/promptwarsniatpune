import { NavLink } from "react-router-dom";
import {
  FileText,
  History,
  Terminal,
  Settings,
  ShieldCheck,
  BookOpen,
} from "lucide-react";

const SIDEBAR_ITEMS = [
  { to: "/workspace", label: "Sanitization Workspace", icon: FileText },
  { to: "/history", label: "Audit History", icon: History },
  { to: "/prompt-log", label: "Prompt Log", icon: Terminal },
  { to: "/settings", label: "Settings & Privacy", icon: Settings },
  { to: "/how-it-works", label: "How It Works", icon: BookOpen },
  { to: "/security", label: "Security Architecture", icon: ShieldCheck },
];

export function Sidebar() {
  return (
    <aside
      aria-label="Application sections"
      className="hidden xl:flex xl:w-60 xl:flex-col xl:border-r xl:border-slate-200 dark:xl:border-slate-800 xl:bg-white dark:xl:bg-slate-950 xl:p-4 shrink-0"
    >
      <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2">
        Platform Modules
      </p>
      <nav className="space-y-1">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
