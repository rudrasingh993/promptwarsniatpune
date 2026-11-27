import React from "react";
import type { DetectedEntity } from "../../engine/types/entities";
import { EntityHighlight } from "../detection/EntityHighlight";

interface OriginalDocumentViewerProps {
  text: string;
  entities: DetectedEntity[];
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onScroll?: () => void;
}

export function OriginalDocumentViewer({
  text,
  entities,
  scrollRef,
  onScroll,
}: OriginalDocumentViewerProps) {
  if (!text) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-xs text-slate-500 dark:text-slate-400">
        No source document loaded yet.
      </div>
    );
  }

  const sorted = [...entities].sort((a, b) => a.start - b.start);
  const segments: React.ReactNode[] = [];
  let cursor = 0;

  for (const entity of sorted) {
    if (entity.start > cursor) {
      segments.push(
        <span key={`txt-${cursor}-${entity.start}`}>{text.slice(cursor, entity.start)}</span>
      );
    }
    segments.push(<EntityHighlight key={entity.id} entity={entity} />);
    cursor = entity.end;
  }

  if (cursor < text.length) {
    segments.push(<span key={`txt-${cursor}-end`}>{text.slice(cursor)}</span>);
  }

  return (
    <div
      ref={scrollRef}
      onScroll={onScroll}
      aria-label="Original document with detected PII highlighted"
      className="h-80 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words ps-scroll"
    >
      {segments}
    </div>
  );
}
