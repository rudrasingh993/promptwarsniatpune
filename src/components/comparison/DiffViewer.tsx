import { useMemo, useRef, useState } from "react";
import { diffWordsWithSpace } from "diff";
import { Copy, Check, Columns2, FileText, ShieldCheck, Table2 } from "lucide-react";
import type { DetectedEntity, ReplacementRecord } from "../../engine/types/entities";
import type { ParsedCsvData } from "../../types/application";
import { Tabs } from "../common/Tabs";
import { Button } from "../common/Button";
import { useToast } from "../../context/ToastContext";
import { ComparisonLegend } from "./ComparisonLegend";
import { OriginalDocumentViewer } from "./OriginalDocumentViewer";
import { SanitizedDocumentViewer } from "./SanitizedDocumentViewer";

interface DiffViewerProps {
  originalText: string;
  sanitizedText: string;
  entities: DetectedEntity[];
  replacements: ReplacementRecord[];
  sourceType: "TEXT" | "TXT" | "CSV";
  originalCsv: ParsedCsvData | null;
  sanitizedCsv: ParsedCsvData | null;
}

type DiffViewTab = "side-by-side" | "diff" | "original" | "sanitized" | "csv-table";

export function DiffViewer({
  originalText,
  sanitizedText,
  entities,
  replacements,
  sourceType,
  originalCsv,
  sanitizedCsv,
}: DiffViewerProps) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<DiffViewTab>("side-by-side");
  const [copied, setCopied] = useState(false);

  const leftScrollRef = useRef<HTMLDivElement | null>(null);
  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  const syncingRef = useRef<boolean>(false);

  const handleSyncScroll = (source: "left" | "right") => {
    if (syncingRef.current) return;
    const fromEl = source === "left" ? leftScrollRef.current : rightScrollRef.current;
    const toEl = source === "left" ? rightScrollRef.current : leftScrollRef.current;
    if (!fromEl || !toEl) return;

    syncingRef.current = true;
    toEl.scrollTop = fromEl.scrollTop;
    toEl.scrollLeft = fromEl.scrollLeft;
    requestAnimationFrame(() => {
      syncingRef.current = false;
    });
  };

  const diffChunks = useMemo(() => {
    if (!originalText) return [];
    // Guard against sluggish word-diffing on huge files (> 120k chars)
    if (originalText.length > 120_000) return [];
    return diffWordsWithSpace(originalText, sanitizedText);
  }, [originalText, sanitizedText]);

  const handleCopySanitized = async () => {
    if (!sanitizedText) return;
    try {
      await navigator.clipboard.writeText(sanitizedText);
      setCopied(true);
      addToast({
        type: "success",
        title: "Sanitized output copied",
        description: "Copied locally to your clipboard.",
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      addToast({
        type: "warning",
        title: "Unable to access clipboard",
        description: "You can download the sanitized file directly below.",
      });
    }
  };

  const tabItems: { id: DiffViewTab; label: string; icon: typeof Columns2 }[] = [
    { id: "side-by-side", label: "Side-by-Side", icon: Columns2 },
    { id: "diff", label: "Inline Diff", icon: FileText },
    { id: "original", label: "Original", icon: FileText },
    { id: "sanitized", label: "Sanitized", icon: ShieldCheck },
    ...(sourceType === "CSV" && originalCsv && sanitizedCsv
      ? [{ id: "csv-table" as const, label: "CSV Table", icon: Table2 }]
      : []),
  ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs<DiffViewTab>
          items={tabItems.map((t) => ({
            id: t.id,
            label: t.label,
            icon: <t.icon className="h-3.5 w-3.5" aria-hidden="true" />,
          }))}
          activeId={activeTab}
          onChange={setActiveTab}
          ariaLabel="Comparison view modes"
        />

        <Button
          variant="outline"
          size="sm"
          disabled={!sanitizedText}
          leftIcon={
            copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )
          }
          onClick={() => void handleCopySanitized()}
        >
          {copied ? "Copied" : "Copy Sanitized"}
        </Button>
      </div>

      <ComparisonLegend />

      {activeTab === "side-by-side" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
              Original Document
            </p>
            <OriginalDocumentViewer
              text={originalText}
              entities={entities}
              scrollRef={leftScrollRef}
              onScroll={() => handleSyncScroll("left")}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Sanitized Output
            </p>
            <SanitizedDocumentViewer
              sanitizedText={sanitizedText}
              replacements={replacements}
              scrollRef={rightScrollRef}
              onScroll={() => handleSyncScroll("right")}
            />
          </div>
        </div>
      )}

      {activeTab === "diff" && (
        <div
          aria-label="Unified inline diff comparison"
          className="h-80 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words ps-scroll"
        >
          {!originalText ? (
            <span className="text-slate-500">Load or paste a document to inspect diffs.</span>
          ) : diffChunks.length === 0 ? (
            <span className="text-slate-500">
              Inline diff disabled for very large documents; use Side-by-Side view.
            </span>
          ) : (
            diffChunks.map((part, idx) => {
              if (part.removed) {
                return (
                  <del
                    key={idx}
                    className="rounded bg-red-100 px-1 text-red-900 line-through dark:bg-red-950/70 dark:text-red-300"
                  >
                    {part.value}
                  </del>
                );
              }
              if (part.added) {
                return (
                  <ins
                    key={idx}
                    className="rounded bg-emerald-100 px-1 font-semibold text-emerald-900 no-underline dark:bg-emerald-950/70 dark:text-emerald-300"
                  >
                    {part.value}
                  </ins>
                );
              }
              return (
                <span key={idx} className="text-slate-600 dark:text-slate-400">
                  {part.value}
                </span>
              );
            })
          )}
        </div>
      )}

      {activeTab === "original" && (
        <OriginalDocumentViewer text={originalText} entities={entities} />
      )}

      {activeTab === "sanitized" && (
        <SanitizedDocumentViewer sanitizedText={sanitizedText} replacements={replacements} />
      )}

      {activeTab === "csv-table" && originalCsv && sanitizedCsv && (
        <div className="h-80 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 ps-scroll">
          <table className="w-full text-left border-collapse text-xs font-mono">
            <thead className="sticky top-0 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-3 py-2 text-slate-500 font-semibold">#</th>
                {sanitizedCsv.headers.map((header, cIdx) => {
                  const origHeader = originalCsv.headers[cIdx] ?? "";
                  const changed = origHeader !== header;
                  return (
                    <th
                      key={cIdx}
                      className={`px-3 py-2 font-semibold ${
                        changed
                          ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : "text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {header || `Column ${cIdx + 1}`}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {sanitizedCsv.rows.slice(0, 200).map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                  <td className="px-3 py-2 text-slate-400">{rIdx + 1}</td>
                  {row.map((cell, cIdx) => {
                    const origCell = originalCsv.rows[rIdx]?.[cIdx] ?? "";
                    const changed = origCell !== cell;
                    return (
                      <td
                        key={cIdx}
                        className={`px-3 py-2 align-top ${
                          changed
                            ? "bg-emerald-50/70 dark:bg-emerald-950/30"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {changed ? (
                          <div className="space-y-0.5">
                            <div className="text-[11px] text-red-700 dark:text-red-400 line-through">
                              {origCell}
                            </div>
                            <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                              {cell}
                            </div>
                          </div>
                        ) : (
                          cell || <span className="text-slate-400 italic">empty</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
