import { RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "../common/Button";
import { Tooltip } from "../common/Tooltip";
import { formatDuration } from "../../utils/formatters";

interface DetectionToolbarProps {
  durationMs: number | undefined;
  onRescan: () => void;
  hasDocument: boolean;
}

export function DetectionToolbar({ durationMs, onRescan, hasDocument }: DetectionToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 py-2">
      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
        <ShieldAlert className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <span>
          Engine: <strong className="text-slate-900 dark:text-slate-200">Deterministic</strong>
          {durationMs !== undefined && ` (${formatDuration(durationMs)})`}
        </span>
      </div>

      <Tooltip content="Re-run local deterministic PII & checksum scan">
        <Button
          variant="outline"
          size="sm"
          disabled={!hasDocument}
          leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          onClick={onRescan}
        >
          Re-scan
        </Button>
      </Tooltip>
    </div>
  );
}
