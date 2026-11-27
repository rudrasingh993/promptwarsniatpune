import type { DetectionStats } from "../../engine/types/entities";
import { ALL_ENTITY_TYPES, ENTITY_METADATA } from "../../utils/constants";
import { DetectionChart } from "./DetectionChart";

interface StatisticsDashboardProps {
  stats: DetectionStats | null;
  replacementCount: number;
}

export function StatisticsDashboard({
  stats,
  replacementCount,
}: StatisticsDashboardProps) {
  const total = stats?.totalOccurrences ?? 0;
  const unique = stats?.uniqueEntities ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Total Occurrences
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{total}</p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Unique Entities
          </p>
          <p className="mt-1 text-xl font-bold text-blue-600 dark:text-blue-400">{unique}</p>
        </div>
        <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Successful Replacements
          </p>
          <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
            {replacementCount}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {ALL_ENTITY_TYPES.map((type) => {
          const meta = ENTITY_METADATA[type];
          const count = stats?.countsByCategory[type] ?? 0;
          return (
            <div
              key={type}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-2 flex items-center justify-between"
            >
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                {meta.shortLabel}
              </span>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{count}</span>
            </div>
          );
        })}
      </div>

      <DetectionChart stats={stats} />
    </div>
  );
}
