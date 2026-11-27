import React, { useRef } from "react";
import { Check } from "lucide-react";
import type { RedactionMode } from "../../engine/types/entities";
import { REDACTION_MODE_INFO } from "../../utils/constants";

interface RedactionModeSelectorProps {
  selectedMode: RedactionMode;
  onSelect: (mode: RedactionMode) => void;
}

const MODES: RedactionMode[] = ["FULL", "PARTIAL", "PSEUDONYMIZATION"];

export function RedactionModeSelector({
  selectedMode,
  onSelect,
}: RedactionModeSelectorProps) {
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIndex = (index + 1) % MODES.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIndex = (index - 1 + MODES.length) % MODES.length;
    }
    if (nextIndex !== -1) {
      e.preventDefault();
      onSelect(MODES[nextIndex]);
      radioRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="space-y-2" role="radiogroup" aria-label="Redaction mode selector">
      {MODES.map((mode, idx) => {
        const info = REDACTION_MODE_INFO[mode];
        const active = selectedMode === mode;

        return (
          <button
            key={mode}
            ref={(el) => {
              radioRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(mode)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`w-full text-left rounded-xl border p-3 transition-all cursor-pointer ${
              active
                ? "border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 dark:border-blue-500 shadow-xs"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {info.label}
              </span>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                  active
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-slate-300 dark:border-slate-600"
                }`}
              >
                {active && <Check className="h-3 w-3" aria-hidden="true" />}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{info.description}</p>
            <p className="mt-1.5 font-mono text-[11px] text-blue-700 dark:text-blue-300">
              Preview: {info.example}
            </p>
          </button>
        );
      })}
    </div>
  );
}
