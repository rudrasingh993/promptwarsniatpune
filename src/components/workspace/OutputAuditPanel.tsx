import { useState } from "react";
import { BarChart3, Download, Columns2 } from "lucide-react";
import type { DetectionResult, RedactionMode, RedactionResult } from "../../engine/types/entities";
import type { DocumentState, ParsedCsvData } from "../../types/application";
import { Card } from "../common/Card";
import { Tabs } from "../common/Tabs";
import { DiffViewer } from "../comparison/DiffViewer";
import { StatisticsDashboard } from "../audit/StatisticsDashboard";
import { ExportPanel } from "../audit/ExportPanel";

type RightTab = "comparison" | "stats" | "export";

interface OutputAuditPanelProps {
  documentState: DocumentState;
  detection: DetectionResult | null;
  redaction: RedactionResult | null;
  sanitizedCsvData: ParsedCsvData | null;
  redactionMode: RedactionMode;
  lastExportAt: number | null;
  onDownload: () => void;
}

/**
 * Right workspace panel containing live side-by-side comparison,
 * detection statistics chart, and local export workflow.
 */
export function OutputAuditPanel({
  documentState,
  detection,
  redaction,
  sanitizedCsvData,
  redactionMode,
  lastExportAt,
  onDownload,
}: OutputAuditPanelProps) {
  const [rightTab, setRightTab] = useState<RightTab>("comparison");
  const hasDocument = Boolean(documentState.rawText);

  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
          3. Sanitized Output &amp; Audit
        </h2>
        <p className="text-xs text-[#5C5A52] dark:text-[#A3A093]">
          Live diff preview, detection charts, and local export
        </p>
      </div>

      <Tabs<RightTab>
        activeId={rightTab}
        onChange={setRightTab}
        ariaLabel="Output comparison and audit tabs"
        items={[
          {
            id: "comparison",
            label: "Comparison",
            icon: <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />,
          },
          {
            id: "stats",
            label: "Statistics",
            icon: <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />,
          },
          {
            id: "export",
            label: "Audit & Export",
            icon: <Download className="h-3.5 w-3.5" aria-hidden="true" />,
          },
        ]}
      />

      {rightTab === "comparison" && (
        <DiffViewer
          originalText={documentState.rawText}
          sanitizedText={redaction?.sanitizedText ?? ""}
          entities={detection?.entities ?? []}
          replacements={redaction?.replacements ?? []}
          sourceType={documentState.sourceType}
          originalCsv={documentState.csvData}
          sanitizedCsv={sanitizedCsvData}
        />
      )}

      {rightTab === "stats" && (
        <StatisticsDashboard
          stats={detection?.stats ?? null}
          replacementCount={redaction?.replacementCount ?? 0}
        />
      )}

      {rightTab === "export" && (
        <ExportPanel
          sourceType={documentState.sourceType}
          redactionMode={redactionMode}
          stats={detection?.stats ?? null}
          replacementCount={redaction?.replacementCount ?? 0}
          hasDocument={hasDocument}
          lastExportAt={lastExportAt}
          onDownload={onDownload}
        />
      )}
    </Card>
  );
}
