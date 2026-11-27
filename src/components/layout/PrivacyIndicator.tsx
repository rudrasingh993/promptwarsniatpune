import { useEffect, useRef, useState } from "react";
import { ShieldCheck, Lock, Cpu, X } from "lucide-react";

export function PrivacyIndicator({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Local processing privacy status"
        className="inline-flex items-center gap-2 rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 shadow-xs hover:bg-emerald-100 dark:hover:bg-emerald-900/60 transition-colors cursor-pointer"
      >
        <span className="relative flex h-2 w-2 text-emerald-600 dark:text-emerald-400 ps-live-dot">
          <span className="inline-flex h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
        </span>
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className={compact ? "hidden sm:inline" : ""}>LOCAL PROCESSING ACTIVE</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Privacy and processing transparency details"
          className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-xl text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-emerald-100 dark:bg-emerald-950/70 p-1.5 text-emerald-700 dark:text-emerald-400">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  Zero-Upload Architecture
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  100% Client-Side Sanitization
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close privacy status"
              className="rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Your original document, uploaded files, detection results, and sanitized output are
            processed inside this browser. The optional Gemini assistant receives generic rule
            information only.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                <Cpu className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                Browser Engine
              </div>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                Detection, Luhn & diff run in memory
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-2 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                <Lock className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Network Boundary
              </div>
              <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                Zero document bytes leave device
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
