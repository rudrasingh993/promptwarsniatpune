import { ALL_ENTITY_TYPES, ENTITY_METADATA } from "../../utils/constants";
import type { DetectionStats, EntityType } from "../../engine/types/entities";
import type { EnabledCategories } from "../../schemas/redaction.schema";
import { Switch } from "../common/Switch";

interface DetectionCategoryListProps {
  enabledCategories: EnabledCategories;
  onToggle: (category: EntityType) => void;
  stats: DetectionStats | null;
}

export function DetectionCategoryList({
  enabledCategories,
  onToggle,
  stats,
}: DetectionCategoryListProps) {
  return (
    <div className="space-y-2.5">
      {ALL_ENTITY_TYPES.map((type) => {
        const meta = ENTITY_METADATA[type];
        const count = stats?.countsByCategory[type] ?? 0;
        const unique = stats?.uniqueByCategory[type] ?? 0;
        const isEnabled = enabledCategories[type];

        return (
          <div
            key={type}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                >
                  {meta.type}
                </span>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {meta.label}
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {meta.validationLabel} •{" "}
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  {count} matches ({unique} unique)
                </span>
              </p>
            </div>

            <Switch
              id={`toggle-cat-${type}`}
              checked={isEnabled}
              onChange={() => onToggle(type)}
              label={`Toggle ${meta.label} detection`}
            />
          </div>
        );
      })}
    </div>
  );
}
