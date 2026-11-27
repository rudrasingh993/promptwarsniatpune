import React from "react";
import type { ReplacementRecord } from "../../engine/types/entities";

interface SanitizedDocumentViewerProps {
  sanitizedText: string;
  replacements: ReplacementRecord[];
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onScroll?: () => void;
}

export function SanitizedDocumentViewer({
  sanitizedText,
  replacements,
  scrollRef,
  onScroll,
}: SanitizedDocumentViewerProps) {
  if (!sanitizedText) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        Sanitized output will appear here automatically.
      </div>
    );
  }

  if (replacements.length === 0) {
    return (
      <div
        ref={scrollRef}
        onScroll={onScroll}
        aria-label="Sanitized document output"
        className="h-80 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words ps-scroll"
      >
        {sanitizedText}
      </div>
    );
  }

  const sorted = [...replacements].sort((a, b) => a.sanitizedStart - b.sanitizedStart);
  const segments: React.ReactNode[] = [];
  let cursor = 0;

  for (const rep of sorted) {
    if (rep.sanitizedStart > cursor) {
      segments.push(
        <span key={`unchanged-${cursor}-${rep.sanitizedStart}`}>
          {sanitizedText.slice(cursor, rep.sanitizedStart)}
        </span>
      );
    }
    segments.push(
      <mark
        key={`rep-${rep.entityId}`}
        title={`Sanitized ${rep.type}`}
        className="rounded bg-emerald-100 px-1 py-0.5 font-semibold text-emerald-900 border-b-2 border-emerald-500 dark:bg-emerald-950/70 dark:text-emerald-200 dark:border-emerald-400"
      >
        {sanitizedText.slice(rep.sanitizedStart, rep.sanitizedEnd)}
      </mark>
    );
    cursor = rep.sanitizedEnd;
  }

  if (cursor < sanitizedText.length) {
    segments.push(
      <span key={`unchanged-${cursor}-end`}>{sanitizedText.slice(cursor)}</span>
    );
  }

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      aria-label="Sanitized document output with replacement highlights"
      className="h-80 overflow-auto rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words ps-scroll"
    >
      {segments}
    </div>
  );
}
