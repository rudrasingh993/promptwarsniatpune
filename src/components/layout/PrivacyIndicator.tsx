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
        className="inline-flex items-center gap-2 rounded-full border border-[#C9D3BF] dark:border-[#333D2C] bg-[#EEF2EA] dark:bg-[#1D2319] px-3 py-1.5 text-[11px] font-semibold tracking-wide text-[#35442C] dark:text-[#A7BE96] hover:bg-[#E4EBE0] dark:hover:bg-[#252D20] transition-colors cursor-pointer"
      >
        <span className="relative flex h-2 w-2 text-[#4A5D3F] dark:text-[#7C966B] ps-live-dot">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#4A5D3F] dark:bg-[#7C966B]" />
        </span>
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className={compact ? "hidden sm:inline" : ""}>LOCAL PROCESSING ACTIVE</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Privacy and processing transparency details"
          className="absolute right-0 mt-2 w-80 sm:w-96 z-50 rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] p-4 shadow-xl text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-[#EEF2EA] dark:bg-[#1D2319] p-1.5 text-[#4A5D3F] dark:text-[#7C966B]">
                <Lock className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A5D3F] dark:text-[#7C966B]">
                  Zero-Upload Architecture
                </p>
                <p className="text-sm font-semibold text-[#141413] dark:text-[#F4F1EA]">
                  100% Client-Side Sanitization
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close privacy status"
              className="rounded-md p-1 text-[#5C5A52] hover:text-[#141413] dark:text-[#A3A093] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#5C5A52] dark:text-[#A3A093]">
            Your original document, uploaded files, detection results, and sanitized output are
            processed inside this browser. The optional Gemini assistant receives generic rule
            information only.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
            <div className="rounded-lg bg-[#F5F2EB] dark:bg-[#1E201B] p-2 border border-[#DDD7C8] dark:border-[#2B2E26]">
              <div className="flex items-center gap-1 font-semibold text-[#141413] dark:text-[#F4F1EA]">
                <Cpu className="h-3.5 w-3.5 text-[#4A5D3F] dark:text-[#7C966B]" />
                Browser Engine
              </div>
              <p className="mt-0.5 text-[#5C5A52] dark:text-[#A3A093]">
                Detection, Luhn &amp; diff run in memory
              </p>
            </div>
            <div className="rounded-lg bg-[#F5F2EB] dark:bg-[#1E201B] p-2 border border-[#DDD7C8] dark:border-[#2B2E26]">
              <div className="flex items-center gap-1 font-semibold text-[#141413] dark:text-[#F4F1EA]">
                <Lock className="h-3.5 w-3.5 text-[#4A5D3F] dark:text-[#7C966B]" />
                Network Boundary
              </div>
              <p className="mt-0.5 text-[#5C5A52] dark:text-[#A3A093]">
                Zero document bytes leave device
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
