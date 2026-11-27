export function Skeleton({ className = "h-4 w-full" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-[#EFECE4] dark:bg-[#1E201B] ${className}`}
    />
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between text-xs text-[#5C5A52] dark:text-[#A3A093] mb-1">
          <span>{label}</span>
          <span>{Math.round(clamped)}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label ?? "Processing progress"}
        aria-valuenow={Math.round(clamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-[#EFECE4] dark:bg-[#1E201B]"
      >
        <div
          style={{ width: `${clamped}%` }}
          className="h-full rounded-full bg-[#4A5D3F] dark:bg-[#7C966B] transition-all duration-200"
        />
      </div>
    </div>
  );
}

export function LoadingIndicator({ label = "Processing locally..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2 text-xs font-medium text-[#5C5A52] dark:text-[#A3A093]"
    >
      <span
        className="h-2.5 w-2.5 rounded-full bg-[#4A5D3F] dark:bg-[#7C966B] animate-ping"
        aria-hidden="true"
      />
      <span>{label}</span>
    </div>
  );
}
