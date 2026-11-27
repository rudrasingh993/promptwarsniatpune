import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Play } from "lucide-react";
import type { RedactionSettings } from "../../schemas/redaction.schema";
import { Button } from "../common/Button";
import { Switch } from "../common/Switch";

interface MaskConfigurationProps {
  settings: RedactionSettings;
  onUpdate: (patch: Partial<RedactionSettings>) => void;
  reuseSessionPseudonyms: boolean;
  onToggleReusePseudonyms: (val: boolean) => void;
  onResetPseudonyms: () => void;
  onApplyRedaction: () => void;
  hasDocument: boolean;
}

export function MaskConfiguration({
  settings,
  onUpdate,
  reuseSessionPseudonyms,
  onToggleReusePseudonyms,
  onResetPseudonyms,
  onApplyRedaction,
  hasDocument,
}: MaskConfigurationProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Advanced Mask & CSV Options</span>
        </button>

        <Button
          size="sm"
          disabled={!hasDocument}
          leftIcon={<Play className="h-3.5 w-3.5" />}
          onClick={onApplyRedaction}
        >
          Apply Redaction
        </Button>
      </div>

      {expanded && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3.5 space-y-3.5">
          {settings.mode === "FULL" && (
            <div>
              <label
                htmlFor="replacement-label-input"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Full Mask Replacement Label
              </label>
              <input
                id="replacement-label-input"
                type="text"
                maxLength={40}
                value={settings.replacementLabel}
                onChange={(e) => {
                  const val = e.target.value.replace(/[<>]/g, "");
                  if (val.trim().length > 0) {
                    onUpdate({ replacementLabel: val });
                  }
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          )}

          {settings.mode === "PARTIAL" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="vis-email"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Visible Email Prefix (0–3)
                </label>
                <input
                  id="vis-email"
                  type="number"
                  min={0}
                  max={3}
                  value={settings.visibleEmailCharacters}
                  onChange={(e) =>
                    onUpdate({
                      visibleEmailCharacters: Math.min(3, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="vis-phone"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Visible Phone Digits (0–4)
                </label>
                <input
                  id="vis-phone"
                  type="number"
                  min={0}
                  max={4}
                  value={settings.visiblePhoneDigits}
                  onChange={(e) =>
                    onUpdate({
                      visiblePhoneDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="vis-card"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Visible Card Digits (0–4)
                </label>
                <input
                  id="vis-card"
                  type="number"
                  min={0}
                  max={4}
                  value={settings.visibleCardDigits}
                  onChange={(e) =>
                    onUpdate({
                      visibleCardDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label
                  htmlFor="vis-aadhaar"
                  className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1"
                >
                  Visible Aadhaar Digits (0–4)
                </label>
                <input
                  id="vis-aadhaar"
                  type="number"
                  min={0}
                  max={4}
                  value={settings.visibleAadhaarDigits}
                  onChange={(e) =>
                    onUpdate({
                      visibleAadhaarDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
          )}

          {settings.mode === "PSEUDONYMIZATION" && (
            <div className="space-y-2.5">
              <Switch
                id="reuse-pseudonyms-switch"
                checked={reuseSessionPseudonyms}
                onChange={onToggleReusePseudonyms}
                label="Reuse pseudonym map across uploads"
                description="Keep mappings between files in this browser session."
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                onClick={onResetPseudonyms}
              >
                Reset Pseudonym Mappings
              </Button>
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <Switch
              id="scan-csv-headers-switch"
              checked={settings.scanCsvHeaders}
              onChange={(val) => onUpdate({ scanCsvHeaders: val })}
              label="Scan CSV header row"
              description="Disabled by default so column names stay readable."
            />
          </div>
        </div>
      )}
    </div>
  );
}
