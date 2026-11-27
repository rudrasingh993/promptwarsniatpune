import { Trash2, CheckCircle2, FileText } from "lucide-react";
import type { AuditRecord } from "../../schemas/settings.schema";
import { ALL_ENTITY_TYPES, ENTITY_METADATA, REDACTION_MODE_INFO } from "../../utils/constants";
import { formatShortDate } from "../../utils/formatters";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface AuditHistoryCardProps {
  record: AuditRecord;
  onDelete: (id: string) => void;
}

export function AuditHistoryCard({ record, onDelete }: AuditHistoryCardProps) {
  const modeLabel =
    REDACTION_MODE_INFO[record.redactionMode as keyof typeof REDACTION_MODE_INFO]?.label ??
    record.redactionMode;

  return (
    <Card padding="md" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="info">
            <FileText className="h-3 w-3" aria-hidden="true" />
            {record.sourceType}
          </Badge>
          <Badge variant="neutral">{modeLabel}</Badge>
          {record.successfulExport && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Exported
            </Badge>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {formatShortDate(record.createdAt)}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onDelete(record.id)}
          aria-label="Delete audit record"
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Delete</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Occurrences</span>
          <p className="font-bold text-slate-900 dark:text-white">{record.totalOccurrences}</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Unique</span>
          <p className="font-bold text-blue-600 dark:text-blue-400">{record.uniqueEntities}</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">Replacements</span>
          <p className="font-bold text-emerald-600 dark:text-emerald-400">
            {record.replacementCount}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ALL_ENTITY_TYPES.map((type) => {
          const count = record.counts[type] ?? 0;
          if (count === 0) return null;
          return (
            <span
              key={type}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${ENTITY_METADATA[type].badgeClass}`}
            >
              {ENTITY_METADATA[type].shortLabel}: {count}
            </span>
          );
        })}
      </div>
    </Card>
  );
}
