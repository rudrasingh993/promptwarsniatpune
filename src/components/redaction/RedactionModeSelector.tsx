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
                ? "border-[#4A5D3F] bg-[#EEF2EA]/75 dark:bg-[#1D2319] dark:border-[#7C966B] shadow-xs"
                : "border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] hover:border-[#B8B09E] dark:hover:border-[#3E4237]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#141413] dark:text-[#F4F1EA]">
                {info.label}
              </span>
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                  active
                    ? "border-[#4A5D3F] bg-[#4A5D3F] text-white dark:border-[#7C966B] dark:bg-[#7C966B] dark:text-[#0E0F0D]"
                    : "border-[#C4BDB0] dark:border-[#3E4237]"
                }`}
              >
                {active && <Check className="h-3 w-3" aria-hidden="true" />}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5C5A52] dark:text-[#A3A093]">{info.description}</p>
            <p className="mt-1.5 font-mono text-[11px] text-[#35442C] dark:text-[#A7BE96]">
              Preview: {info.example}
            </p>
          </button>
        );
      })}
    </div>
  );
}
