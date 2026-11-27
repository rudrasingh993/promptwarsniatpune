import { CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { DetectionStats, RedactionMode } from "../../engine/types/entities";
import type { SourceType } from "../../schemas/settings.schema";
import { REDACTION_MODE_INFO } from "../../utils/constants";
import { formatTimestamp } from "../../utils/formatters";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";

interface AuditExportPanelProps {
  sourceType: SourceType;
  redactionMode: RedactionMode;
  stats: DetectionStats | null;
  replacementCount: number;
  hasDocument: boolean;
  lastExportAt: number | null;
  onDownload: () => void;
}

export function AuditSummary({
  sourceType,
  redactionMode,
  stats,
  replacementCount,
}: Omit<AuditExportPanelProps, "hasDocument" | "lastExportAt" | "onDownload">) {
  const timestamp = Date.now();
  const safeFormat = sourceType === "CSV" ? "CSV" : "TXT";

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-900 dark:text-white">
          Pre-Export Audit Summary
        </span>
        <Badge variant="info">{safeFormat} Output</Badge>
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Source Type</dt>
          <dd className="font-semibold text-slate-900 dark:text-slate-100">{sourceType}</dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Active Mode</dt>
          <dd className="font-semibold text-slate-900 dark:text-slate-100">
            {REDACTION_MODE_INFO[redactionMode].label}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Total Occurrences</dt>
          <dd className="font-semibold text-slate-900 dark:text-slate-100">
            {stats?.totalOccurrences ?? 0}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Unique Entities</dt>
          <dd className="font-semibold text-slate-900 dark:text-slate-100">
            {stats?.uniqueEntities ?? 0}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Replacements Applied</dt>
          <dd className="font-semibold text-emerald-700 dark:text-emerald-400">
            {replacementCount}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Audit Timestamp</dt>
          <dd className="font-semibold text-slate-900 dark:text-slate-100">
            {formatTimestamp(timestamp)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export function ExportPanel({
  sourceType,
  redactionMode,
  stats,
  replacementCount,
  hasDocument,
  lastExportAt,
  onDownload,
}: AuditExportPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const targetFilename = sourceType === "CSV" ? "sanitized-output.csv" : "sanitized-output.txt";

  return (
    <div className="space-y-3">
      <AuditSummary
        sourceType={sourceType}
        redactionMode={redactionMode}
        stats={stats}
        replacementCount={replacementCount}
      />

      <Button
        variant="success"
        size="lg"
        className="w-full"
        disabled={!hasDocument}
        leftIcon={<Download className="h-4 w-4" />}
        onClick={onDownload}
      >
        Download Sanitized File ({targetFilename})
      </Button>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span>
          Generated locally via Blob URL. Original source filenames are omitted from audit logs.
        </span>
      </p>

      {lastExportAt && (
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          className="flex items-center gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 p-3 text-xs text-emerald-900 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div>
            <p className="font-semibold">Sanitized export complete</p>
            <p className="text-[11px] opacity-85">
              Downloaded {targetFilename} at {formatTimestamp(lastExportAt)}.
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
