import { useState } from "react";
import {
  ShieldAlert,
  SlidersHorizontal,
  ListChecks,
  BarChart3,
  Download,
  Columns2,
  AlertTriangle,
} from "lucide-react";
import type { EntityType } from "../engine/types/entities";
import { USER_ADVISORIES } from "../utils/constants";
import { useWorkspace } from "../context/workspaceStore";
import { useToast } from "../context/ToastContext";
import { AppLayout } from "../components/layout/AppLayout";
import { Card } from "../components/common/Card";
import { Tabs } from "../components/common/Tabs";
import { Modal } from "../components/common/Modal";
import { EmptyState } from "../components/common/EmptyState";
import { WorkspaceHeader } from "../components/workspace/WorkspaceHeader";
import { DocumentInput } from "../components/workspace/DocumentInput";
import { DetectionToolbar } from "../components/detection/DetectionToolbar";
import { DetectionCategoryList } from "../components/detection/DetectionCategoryList";
import { DetectionResultCard } from "../components/detection/DetectionResultCard";
import { EntityCounter } from "../components/detection/EntityHighlight";
import { RedactionModeSelector } from "../components/redaction/RedactionModeSelector";
import { MaskConfiguration } from "../components/redaction/MaskConfiguration";
import { DiffViewer } from "../components/comparison/DiffViewer";
import { StatisticsDashboard } from "../components/audit/StatisticsDashboard";
import { ExportPanel } from "../components/audit/ExportPanel";
import { RuleExplanation } from "../components/prompt-log/RuleExplanation";

type CenterTab = "redaction" | "categories" | "entities";
type RightTab = "comparison" | "stats" | "export";

export function WorkspacePage() {
  const {
    documentState,
    settings,
    detection,
    redaction,
    sanitizedCsvData,
    reuseSessionPseudonyms,
    setReuseSessionPseudonyms,
    toggleCategory,
    setRedactionMode,
    updateSettings,
    runSanitizationNow,
    resetPseudonymMappings,
    exportCurrentDocument,
    lastExportAt,
    isDeferredPending,
  } = useWorkspace();
  const { addToast } = useToast();

  const [centerTab, setCenterTab] = useState<CenterTab>("redaction");
  const [rightTab, setRightTab] = useState<RightTab>("comparison");
  const [explainingEntity, setExplainingEntity] = useState<EntityType | null>(null);

  const hasDocument = Boolean(documentState.rawText);

  const handleDownload = async () => {
    const res = await exportCurrentDocument();
    if (res) {
      addToast({
        type: "success",
        title: "Sanitized file downloaded",
        description: res.cloudSynced
          ? `Saved locally as ${res.filename} and synced aggregate metadata to Google Cloud Firestore.`
          : `Saved locally as ${res.filename}.`,
      });
    }
  };

  return (
    <AppLayout hideFooter>
      <WorkspaceHeader />

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {detection
          ? `Detected ${detection.stats.totalOccurrences} sensitive occurrences across ${detection.stats.uniqueEntities} unique entities.`
          : "No document loaded."}
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Three-panel primary workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT PANEL: Document Input & Upload Controls */}
          <div className="lg:col-span-4">
            <DocumentInput />
          </div>

          {/* CENTER PANEL: Detection, Classification & Redaction Controls */}
          <div className="lg:col-span-4">
            <Card padding="md" className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  2. Detection & Redaction Controls
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure entities, Luhn checks, and masking mode
                </p>
              </div>

              <DetectionToolbar
                durationMs={detection?.durationMs}
                onRescan={runSanitizationNow}
                hasDocument={hasDocument}
              />
              {isDeferredPending && (
                <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400">
                  Updating detection scan...
                </p>
              )}

              <EntityCounter
                totalOccurrences={detection?.stats.totalOccurrences ?? 0}
                uniqueEntities={detection?.stats.uniqueEntities ?? 0}
                rejectedCards={detection?.stats.rejectedCreditCardCandidates ?? 0}
              />

              <Tabs<CenterTab>
                activeId={centerTab}
                onChange={setCenterTab}
                ariaLabel="Detection and redaction configuration tabs"
                items={[
                  {
                    id: "redaction",
                    label: "Redaction",
                    icon: <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                  {
                    id: "categories",
                    label: "Categories",
                    icon: <ListChecks className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                  {
                    id: "entities",
                    label: "Matches",
                    badge: detection?.entities.length ?? 0,
                    icon: <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />,
                  },
                ]}
              />

              {centerTab === "redaction" && (
                <div className="space-y-4">
                  <RedactionModeSelector
                    selectedMode={settings.mode}
                    onSelect={setRedactionMode}
                  />
                  <MaskConfiguration
                    settings={settings}
                    onUpdate={updateSettings}
                    reuseSessionPseudonyms={reuseSessionPseudonyms}
                    onToggleReusePseudonyms={setReuseSessionPseudonyms}
                    onResetPseudonyms={() => {
                      resetPseudonymMappings();
                      addToast({
                        type: "info",
                        title: "Pseudonym mappings reset",
                        description: "New tokens will be assigned starting from _001.",
                      });
                    }}
                    onApplyRedaction={() => {
                      runSanitizationNow();
                      addToast({
                        type: "success",
                        title: "Sanitization refreshed",
                        description: "Offset-safe redaction applied locally.",
                      });
                    }}
                    hasDocument={hasDocument}
                  />
                </div>
              )}

              {centerTab === "categories" && (
                <DetectionCategoryList
                  enabledCategories={settings.enabledCategories}
                  onToggle={toggleCategory}
                  stats={detection?.stats ?? null}
                />
              )}

              {centerTab === "entities" && (
                <div className="max-h-96 overflow-y-auto space-y-2.5 pr-1 ps-scroll">
                  {!detection || detection.entities.length === 0 ? (
                    <EmptyState
                      icon={<ShieldAlert className="h-5 w-5" />}
                      title="No PII entities detected"
                      description={
                        hasDocument
                          ? "No enabled PII patterns matched, or numeric candidates failed Luhn/format validation."
                          : "Load sample data or paste text on the left to inspect matches."
                      }
                    />
                  ) : (
                    detection.entities.map((entity, idx) => (
                      <DetectionResultCard
                        key={entity.id}
                        entity={entity}
                        index={idx}
                        onExplainRule={(type) => setExplainingEntity(type)}
                      />
                    ))
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* RIGHT PANEL: Live Comparison, Statistics & Export */}
          <div className="lg:col-span-4">
            <Card padding="md" className="space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  3. Sanitized Output & Audit
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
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
                  redactionMode={settings.mode}
                  stats={detection?.stats ?? null}
                  replacementCount={redaction?.replacementCount ?? 0}
                  hasDocument={hasDocument}
                  lastExportAt={lastExportAt}
                  onDownload={() => void handleDownload()}
                />
              )}
            </Card>
          </div>
        </div>

        {/* Responsible Use Advisory Strip */}
        <Card padding="sm" className="bg-[#EFECE4]/80 dark:bg-[#1E201B] border-[#DDD7C8] dark:border-[#2B2E26]">
          <div className="flex items-start gap-2.5 text-xs text-[#5C5A52] dark:text-[#A3A093]">
            <AlertTriangle className="h-4 w-4 text-[#4A5D3F] dark:text-[#8FA97E] shrink-0 mt-0.5" />
            <div className="flex flex-wrap gap-x-4 gap-y-1">
              <strong className="font-semibold text-[#141413] dark:text-[#F4F1EA]">
                Responsible-Use Advisories:
              </strong>
              {USER_ADVISORIES.slice(0, 3).map((adv) => (
                <span key={adv}>• {adv}</span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Rule Explanation Modal triggered from entity cards */}
      <Modal
        open={explainingEntity !== null}
        onClose={() => setExplainingEntity(null)}
        title="Detection & Redaction Rule Explanation"
        description="Educational rule breakdown using metadata only—zero document content is sent."
        maxWidthClass="max-w-2xl"
      >
        {explainingEntity && <RuleExplanation initialEntityType={explainingEntity} />}
      </Modal>
    </AppLayout>
  );
}
