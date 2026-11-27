import type { RedactionMode } from "../../engine/types/entities";
import type { RedactionSettings as RedactionSettingsType } from "../../schemas/redaction.schema";
import { REDACTION_MODE_INFO } from "../../utils/constants";
import { Card } from "../common/Card";
import { Dropdown } from "../common/Dropdown";
import { PartialMaskFields } from "../redaction/PartialMaskFields";

interface RedactionSettingsProps {
  settings: RedactionSettingsType;
  onUpdate: (patch: Partial<RedactionSettingsType>) => void;
}

/**
 * Settings section for default redaction mode, full-mask replacement label, and partial visibility.
 */
export function RedactionSettings({ settings, onUpdate }: RedactionSettingsProps) {
  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h3 className="text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
          Default Redaction Configuration
        </h3>
        <p className="text-xs text-[#5C5A52] dark:text-[#A3A093]">
          Customize default redaction mode, full-mask replacement label, and partial visibility.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Dropdown
          label="Default Redaction Mode"
          value={settings.mode}
          onChange={(mode) => onUpdate({ mode: mode as RedactionMode })}
          options={(["FULL", "PARTIAL", "PSEUDONYMIZATION"] as RedactionMode[]).map((m) => ({
            value: m,
            label: REDACTION_MODE_INFO[m].label,
          }))}
        />

        <div>
          <label
            htmlFor="settings-replacement-label"
            className="block text-xs font-medium text-[#5C5A52] dark:text-[#A3A093] mb-1"
          >
            Default Replacement Label
          </label>
          <input
            id="settings-replacement-label"
            type="text"
            maxLength={40}
            value={settings.replacementLabel}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[<>]/g, "");
              if (cleaned.trim()) onUpdate({ replacementLabel: cleaned });
            }}
            className="w-full rounded-lg border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] px-3 py-2 font-mono text-sm text-[#141413] dark:text-[#F4F1EA]"
          />
        </div>
      </div>

      <PartialMaskFields
        settings={settings}
        onUpdate={onUpdate}
        idPrefix="settings-vis"
        columnsClass="grid-cols-2 sm:grid-cols-4"
      />
    </Card>
  );
}
