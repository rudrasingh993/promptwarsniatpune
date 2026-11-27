export function ComparisonLegend() {
  return (
    <div
      aria-label="Comparison color legend"
      className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400"
    >
      <div className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-xs bg-red-200 border border-red-400 dark:bg-red-900/70 dark:border-red-600" />
        <span>Original sensitive data</span>
      </div>
      <div className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-xs bg-emerald-200 border border-emerald-400 dark:bg-emerald-900/70 dark:border-emerald-600" />
        <span>Sanitized replacement</span>
      </div>
      <div className="inline-flex items-center gap-1.5">
        <span className="h-3 w-3 rounded-xs bg-slate-200 border border-slate-400 dark:bg-slate-700 dark:border-slate-500" />
        <span>Unchanged content</span>
      </div>
    </div>
  );
}
