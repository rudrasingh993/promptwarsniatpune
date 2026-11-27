export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-slate-200 dark:bg-slate-800 ${className}`}
    />
  );
}

export function ProgressBar({
  value,
  label,
}: {
  value: number;
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400 mb-1">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          style={{ width: `${clamped}%` }}
          className="h-full rounded-full bg-[#2563EB] transition-all duration-200"
        />
      </div>
    </div>
  );
}

export function LoadingIndicator({ label = "Processing locally..." }: { label?: string }) {
  return (
    <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
      <span className="h-2.5 w-2.5 rounded-full bg-blue-600 animate-ping" />
      <span>{label}</span>
    </div>
  );
}
