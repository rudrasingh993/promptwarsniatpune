import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Shield, ArrowRight } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";
import type { FontScale } from "../../context/ThemeContext";
import { PrivacyIndicator } from "./PrivacyIndicator";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { Button } from "../common/Button";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/workspace", label: "Workspace" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/security", label: "Security" },
  { to: "/history", label: "History" },
  { to: "/prompt-log", label: "Prompt Log" },
  { to: "/settings", label: "Settings" },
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
    <header className="sticky top-0 z-40">
      {/* Slim Obsidian Accessibility & Trust Bar */}
      <div className="bg-[#141413] text-[#E8E3D8] text-[11px] py-1.5 px-4 border-b border-[#2B2E26]">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <span className="tracking-widest uppercase text-[10px] font-medium text-[#A3A093]">
            PrivacyShield • Client-Side Data Sanitization
          </span>

          <div className="flex items-center gap-3">
            <a
              href="#main-content"
              className="hidden sm:inline text-[#D5CFC0] hover:text-white underline-offset-2 hover:underline"
            >
              Skip to Main Content
            </a>
            <div
              role="group"
              aria-label="Text size accessibility controls"
              className="inline-flex items-center gap-0.5 rounded border border-[#2B2E26] bg-[#1E201B] px-1 py-0.5"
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
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                      active ? "bg-[#4A5D3F] text-white" : "text-[#A3A093] hover:text-white"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Minimalist Main Navigation Bar */}
      <div className="border-b border-[#DDD7C8] dark:border-[#2B2E26] bg-white/95 dark:bg-[#161714]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              to="/"
              className="flex items-center gap-2.5 focus-visible:outline-2 rounded-lg shrink-0"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#141413] dark:bg-[#F4F1EA] text-[#F5F2EB] dark:text-[#141413]">
                <Shield className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <span className="text-base font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
                PrivacyShield
              </span>
            </Link>

            <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
              {NAV_LINKS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={({ isActive }) =>
                    `px-3 py-2 text-xs font-medium tracking-wide transition-colors border-b-2 ${
                      isActive
                        ? "border-[#4A5D3F] text-[#141413] dark:border-[#7C966B] dark:text-[#F4F1EA] font-semibold"
                        : "border-transparent text-[#5C5A52] hover:text-[#141413] dark:text-[#A3A093] dark:hover:text-[#F4F1EA]"
                    }`
                  }
                >
                  {label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <PrivacyIndicator compact />
              <div className="hidden sm:block">
                <ThemeSwitcher />
              </div>
              {!isWorkspace && (
                <Link to="/workspace" className="hidden md:inline-flex">
                  <Button
                    variant="secondary"
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  >
                    Launch Workspace
                  </Button>
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-expanded={mobileOpen}
                aria-label="Toggle navigation menu"
                className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#DDD7C8] dark:border-[#2B2E26] p-2 text-[#141413] dark:text-[#F4F1EA] hover:bg-[#EFECE4] dark:hover:bg-[#1E201B]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-b border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] px-4 py-3 space-y-2 shadow-lg">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-[#EEF2EA] text-[#35442C] dark:bg-[#1D2319] dark:text-[#A7BE96]"
                      : "text-[#5C5A52] hover:bg-[#EFECE4] dark:text-[#A3A093] dark:hover:bg-[#1E201B]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center justify-between pt-2 border-t border-[#DDD7C8] dark:border-[#2B2E26]">
            <ThemeSwitcher />
            <Link to="/workspace" onClick={() => setMobileOpen(false)}>
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              >
                Launch Workspace
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
