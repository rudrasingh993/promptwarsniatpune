import { Cpu, Sparkles, Terminal } from "lucide-react";
import type { PromptLog } from "../../schemas/gemini.schema";
import { formatDuration, formatTimestamp } from "../../utils/formatters";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

export function PromptLogCard({ entry }: { entry: PromptLog }) {
  const isGemini = entry.source === "GEMINI";
  const isLocalScan = entry.source === "LOCAL_DETECTION";

  return (
    <Card padding="md" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isGemini ? "info" : isLocalScan ? "success" : "neutral"}>
            {isGemini ? (
              <Sparkles className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Cpu className="h-3 w-3" aria-hidden="true" />
            )}
            {isGemini
              ? "Gemini API (Metadata Only)"
              : isLocalScan
                ? "Local Detection Event"
                : "Local Rule Fallback"}
          </Badge>

          <Badge
            variant={
              entry.status === "SUCCESS"
                ? "success"
                : entry.status === "ERROR"
                  ? "danger"
                  : "warning"
            }
          >
            {entry.status}
          </Badge>
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          {formatTimestamp(entry.createdAt)}
        </span>
      </div>

      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Template ID</dt>
          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {entry.templateId} ({entry.templateVersion})
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Task Type</dt>
          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {entry.task}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Engine / Model</dt>
          <dd className="font-mono text-slate-900 dark:text-slate-100 truncate">{entry.model}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Duration</dt>
          <dd className="font-mono text-slate-900 dark:text-slate-100">
            {formatDuration(entry.durationMs)}
          </dd>
        </div>
      </dl>

      {entry.responseSummary && (
        <div className="flex items-start gap-2 rounded-lg bg-slate-50 dark:bg-slate-950 px-3 py-2 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
          <Terminal className="h-3.5 w-3.5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{entry.responseSummary}</span>
        </div>
      )}
    </Card>
  );
}
