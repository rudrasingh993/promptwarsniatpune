import { useState } from "react";
import { ChevronDown, ChevronUp, RotateCcw, Play } from "lucide-react";
import type { RedactionSettings } from "../../schemas/redaction.schema";
import { Button } from "../common/Button";
import { Switch } from "../common/Switch";
import { PartialMaskFields } from "./PartialMaskFields";

interface MaskConfigurationProps {
  settings: RedactionSettings;
  onUpdate: (patch: Partial<RedactionSettings>) => void;
  reuseSessionPseudonyms: boolean;
  onToggleReusePseudonyms: (val: boolean) => void;
  onResetPseudonyms: () => void;
  onApplyRedaction: () => void;
  hasDocument: boolean;
}

/**
 * Expandable workspace configuration panel for Full, Partial, Pseudonymization, and CSV options.
 */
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
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5A52] dark:text-[#A3A093] hover:text-[#4A5D3F] dark:hover:text-[#A7BE96] cursor-pointer"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
          <span>Advanced Mask &amp; CSV Options</span>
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
        <div className="rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB]/70 dark:bg-[#0E0F0D] p-3.5 space-y-3.5">
          {settings.mode === "FULL" && (
            <div>
              <label
                htmlFor="replacement-label-input"
                className="block text-xs font-medium text-[#141413] dark:text-[#F4F1EA] mb-1"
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
                className="w-full rounded-lg border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] px-3 py-1.5 font-mono text-xs text-[#141413] dark:text-[#F4F1EA]"
              />
            </div>
          )}

          {settings.mode === "PARTIAL" && (
            <PartialMaskFields settings={settings} onUpdate={onUpdate} idPrefix="vis" />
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

          <div className="pt-2 border-t border-[#DDD7C8] dark:border-[#2B2E26]">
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
