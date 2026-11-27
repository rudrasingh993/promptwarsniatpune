import { ALL_ENTITY_TYPES, ENTITY_METADATA } from "../../utils/constants";
import type { EntityType } from "../../engine/types/entities";
import type { EnabledCategories } from "../../schemas/redaction.schema";
import { Card } from "../common/Card";
import { Switch } from "../common/Switch";

interface DetectionSettingsProps {
  enabledCategories: EnabledCategories;
  scanCsvHeaders: boolean;
  onToggleCategory: (category: EntityType) => void;
  onToggleCsvHeaders: (val: boolean) => void;
}

export function DetectionSettings({
  enabledCategories,
  scanCsvHeaders,
  onToggleCategory,
  onToggleCsvHeaders,
}: DetectionSettingsProps) {
  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Detection Categories & CSV Behavior
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Changes apply immediately to the active workspace.
        </p>
      </div>

      <div className="space-y-3">
        {ALL_ENTITY_TYPES.map((type) => {
          const meta = ENTITY_METADATA[type];
          return (
            <Switch
              key={type}
              id={`settings-cat-${type}`}
              checked={enabledCategories[type]}
              onChange={() => onToggleCategory(type)}
              label={`${meta.label} (${type})`}
              description={meta.description}
            />
          );
        })}
      </div>

      <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
        <Switch
          id="settings-scan-csv-headers"
          checked={scanCsvHeaders}
          onChange={onToggleCsvHeaders}
          label="Scan CSV header row"
          description="Keep disabled to preserve column names unless headers contain PII."
        />
      </div>
    </Card>
  );
}
