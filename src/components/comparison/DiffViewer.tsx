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
import { InlineDiffView } from "./InlineDiffView";
import { CsvComparisonTable } from "./CsvComparisonTable";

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

/**
 * Multi-view document comparison component supporting synchronized side-by-side scrolling,
 * word-level inline diffs, single-pane mobile views, and structured CSV row/column comparison.
 */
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
    if (!originalText || originalText.length > 120_000) return [];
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
              <Check className="h-3.5 w-3.5 text-[#4A5D3F]" />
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
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#991B1B] dark:text-[#FCA5A5]">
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
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#35442C] dark:text-[#A7BE96]">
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
        <InlineDiffView originalText={originalText} diffChunks={diffChunks} />
      )}

      {activeTab === "original" && (
        <OriginalDocumentViewer text={originalText} entities={entities} />
      )}

      {activeTab === "sanitized" && (
        <SanitizedDocumentViewer sanitizedText={sanitizedText} replacements={replacements} />
      )}

      {activeTab === "csv-table" && originalCsv && sanitizedCsv && (
        <CsvComparisonTable originalCsv={originalCsv} sanitizedCsv={sanitizedCsv} />
      )}
    </div>
  );
}
