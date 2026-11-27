import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Shield,
  ArrowRight,
  Home,
  FileSearch,
  BookOpen,
  ShieldCheck,
  History,
  Terminal,
  Settings,
} from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { FontScale } from "../../context/ThemeContext";
import { PrivacyIndicator } from "./PrivacyIndicator";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { Button } from "../common/Button";

const NAV_LINKS = [
  { to: "/", label: "Home", icon: Home },
  { to: "/workspace", label: "Workspace", icon: FileSearch },
  { to: "/how-it-works", label: "How It Works", icon: BookOpen },
  { to: "/security", label: "Security & Privacy", icon: ShieldCheck },
  { to: "/history", label: "Audit History", icon: History },
  { to: "/prompt-log", label: "Prompt Log", icon: Terminal },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isWorkspace = location.pathname === "/workspace";
  const { fontScale, setFontScale } = useTheme();

  const fontButtons: { scale: FontScale; label: string; aria: string }[] = [
    { scale: "sm", label: "A-", aria: "Decrease text size" },
    { scale: "md", label: "A", aria: "Default text size" },
    { scale: "lg", label: "A+", aria: "Increase text size" },
  ];

  return (
    <header className="sticky top-0 z-40 shadow-xs">
      {/* Tier 1: Official Portal Utility Strip (inspired by cybercrime.gov.in accessibility & trust bar) */}
      <div className="bg-[#0B162C] text-slate-200 text-[11px] py-1.5 px-4 border-b border-slate-800">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="font-semibold tracking-wide text-sky-300">
              PRIVACYSHIELD PORTAL
            </span>
            <span className="hidden md:inline text-slate-400">
              | Client-Side PII Detection &amp; Data Sanitization Instrument
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#main-content"
              className="hidden sm:inline text-slate-300 hover:text-white underline-offset-2 hover:underline"
            >
              Skip to Main Content
            </a>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">
              |
            </span>
            <div
              role="group"
              aria-label="Text size accessibility controls"
              className="inline-flex items-center gap-0.5 rounded border border-slate-700 bg-slate-900/80 px-1 py-0.5"
            >
              {fontButtons.map((btn) => {
                const active = fontScale === btn.scale;
                return (
                  <button
                    key={btn.scale}
                    type="button"
                    onClick={() => setFontScale(btn.scale)}
                    aria-label={btn.aria}
                    aria-pressed={active}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold transition-colors cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
            <span className="hidden lg:inline text-emerald-400 font-semibold">
              • 100% Local Processing
            </span>
          </div>
        </div>
      </div>

      {/* Tier 2: Brand Identity & Primary Controls */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            <Link
              to="/"
              className="flex items-center gap-3 focus-visible:outline-2 rounded-lg shrink-0"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101B32] border-2 border-blue-500/50 text-sky-400 shadow-sm">
                <Shield className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="leading-tight">
                <span className="block text-lg font-extrabold tracking-tight text-[#101B32] dark:text-white">
                  PrivacyShield
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Your Data. Your Privacy. Your Control.
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-2 sm:gap-3">
              <PrivacyIndicator compact />
              <div className="hidden sm:block">
                <ThemeSwitcher />
              </div>
              {!isWorkspace && (
                <Link to="/workspace" className="hidden md:inline-flex">
                  <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                    Launch Workspace
                  </Button>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
                className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tier 3: Structured Horizontal Portal Navigation Bar (Desktop) */}
      <div className="hidden lg:block bg-[#101B32] dark:bg-slate-900 border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold tracking-wide border-b-2 transition-colors ${
                    isActive
                      ? "border-sky-400 bg-[#18294A] text-white"
                      : "border-transparent text-slate-300 hover:bg-[#162542] hover:text-white"
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-2 shadow-lg">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
            <ThemeSwitcher />
            <Link to="/workspace" onClick={() => setMobileOpen(false)}>
              <Button size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                Launch Workspace
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
