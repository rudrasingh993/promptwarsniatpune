import type { RedactionSettings } from "../../schemas/redaction.schema";
import { clamp } from "../../utils/helpers";

interface VisibilityFieldSpec {
  key:
    "visibleEmailCharacters" | "visiblePhoneDigits" | "visibleCardDigits" | "visibleAadhaarDigits";
  label: string;
  max: number;
}

const VISIBILITY_FIELDS: readonly VisibilityFieldSpec[] = [
  { key: "visibleEmailCharacters", label: "Visible Email Prefix (0–3)", max: 3 },
  { key: "visiblePhoneDigits", label: "Visible Phone Digits (0–4)", max: 4 },
  { key: "visibleCardDigits", label: "Visible Card Digits (0–4)", max: 4 },
  { key: "visibleAadhaarDigits", label: "Visible Aadhaar Digits (0–4)", max: 4 },
];

interface PartialMaskFieldsProps {
  settings: RedactionSettings;
  onUpdate: (patch: Partial<RedactionSettings>) => void;
  idPrefix: string;
  columnsClass?: string;
}

/**
 * Shared configurable visibility controls for Partial Mask mode.
 */
export function PartialMaskFields({
  settings,
  onUpdate,
  idPrefix,
  columnsClass = "grid-cols-2",
}: PartialMaskFieldsProps) {
  return (
    <div className={`grid ${columnsClass} gap-3`}>
      {VISIBILITY_FIELDS.map((field) => {
        const inputId = `${idPrefix}-${field.key}`;
        return (
          <div key={field.key}>
            <label
              htmlFor={inputId}
              className="block text-[11px] font-medium text-[#5C5A52] dark:text-[#A3A093] mb-1"
            >
              {field.label}
            </label>
            <input
              id={inputId}
              type="number"
              min={0}
              max={field.max}
              value={settings[field.key]}
              onChange={(e) =>
                onUpdate({
                  [field.key]: clamp(Number(e.target.value) || 0, 0, field.max),
                })
              }
              className="w-full rounded-lg border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] px-2.5 py-1.5 text-xs text-[#141413] dark:text-[#F4F1EA]"
            />
          </div>
        );
      })}
    </div>
  );
}
