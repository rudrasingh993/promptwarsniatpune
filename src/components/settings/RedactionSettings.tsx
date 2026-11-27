import type { RedactionMode } from "../../engine/types/entities";
import type { RedactionSettings as RedactionSettingsType } from "../../schemas/redaction.schema";
import { REDACTION_MODE_INFO } from "../../utils/constants";
import { Card } from "../common/Card";
import { Dropdown } from "../common/Dropdown";

interface RedactionSettingsProps {
  settings: RedactionSettingsType;
  onUpdate: (patch: Partial<RedactionSettingsType>) => void;
}

export function RedactionSettings({ settings, onUpdate }: RedactionSettingsProps) {
  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Default Redaction Configuration
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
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
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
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
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        <div>
          <label
            htmlFor="settings-vis-email"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            Email Prefix (0–3)
          </label>
          <input
            id="settings-vis-email"
            type="number"
            min={0}
            max={3}
            value={settings.visibleEmailCharacters}
            onChange={(e) =>
              onUpdate({
                visibleEmailCharacters: Math.min(3, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="settings-vis-phone"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            Phone Digits (0–4)
          </label>
          <input
            id="settings-vis-phone"
            type="number"
            min={0}
            max={4}
            value={settings.visiblePhoneDigits}
            onChange={(e) =>
              onUpdate({
                visiblePhoneDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="settings-vis-card"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            Card Digits (0–4)
          </label>
          <input
            id="settings-vis-card"
            type="number"
            min={0}
            max={4}
            value={settings.visibleCardDigits}
            onChange={(e) =>
              onUpdate({
                visibleCardDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label
            htmlFor="settings-vis-aadhaar"
            className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
          >
            Aadhaar Digits (0–4)
          </label>
          <input
            id="settings-vis-aadhaar"
            type="number"
            min={0}
            max={4}
            value={settings.visibleAadhaarDigits}
            onChange={(e) =>
              onUpdate({
                visibleAadhaarDigits: Math.min(4, Math.max(0, Number(e.target.value) || 0)),
              })
            }
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
          />
        </div>
      </div>
    </Card>
  );
}
