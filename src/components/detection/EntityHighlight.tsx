import type { DetectedEntity } from "../../engine/types/entities";
import { ENTITY_METADATA } from "../../utils/constants";

export function EntityHighlight({ entity }: { entity: DetectedEntity }) {
  const meta = ENTITY_METADATA[entity.type];

  return (
    <mark
      title={`${meta.label} (${entity.type}) • ${entity.validationStatus}`}
      aria-label={`${meta.label}: ${entity.value}`}
      className={`inline-flex items-baseline gap-1 rounded px-1 py-0.5 font-mono text-xs ${meta.highlightClass}`}
    >
      <span>{entity.value}</span>
      <span className="text-[9px] font-sans font-bold uppercase tracking-wider opacity-80 select-none">
        {meta.shortLabel}
      </span>
    </mark>
  );
}

export function EntityCounter({
  totalOccurrences,
  uniqueEntities,
  rejectedCards,
}: {
  totalOccurrences: number;
  uniqueEntities: number;
  rejectedCards: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-center">
        <p className="text-lg font-bold text-slate-900 dark:text-white">{totalOccurrences}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">Occurrences</p>
      </div>
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-center">
        <p className="text-lg font-bold text-blue-600 dark:text-blue-400">{uniqueEntities}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">Unique</p>
      </div>
      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-center">
        <p className="text-lg font-bold text-amber-600 dark:text-amber-400">{rejectedCards}</p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">Luhn Rejected</p>
      </div>
    </div>
  );
}
