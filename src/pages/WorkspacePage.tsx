import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import type { EntityType } from "../engine/types/entities";
import { USER_ADVISORIES } from "../utils/constants";
import { useWorkspace } from "../context/workspaceStore";
import { useToast } from "../context/ToastContext";
import { AppLayout } from "../components/layout/AppLayout";
import { Card } from "../components/common/Card";
import { Modal } from "../components/common/Modal";
import { WorkspaceHeader } from "../components/workspace/WorkspaceHeader";
import { DocumentInput } from "../components/workspace/DocumentInput";
import { DetectionRedactionPanel } from "../components/workspace/DetectionRedactionPanel";
import { OutputAuditPanel } from "../components/workspace/OutputAuditPanel";
import { RuleExplanation } from "../components/prompt-log/RuleExplanation";

/**
 * Primary three-column sanitization workspace orchestrating local document input,
 * detection/redaction controls, live side-by-side comparison, and local export.
 */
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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4">
            <DocumentInput />
          </div>

          <div className="lg:col-span-4">
            <DetectionRedactionPanel
              hasDocument={hasDocument}
              isDeferredPending={isDeferredPending}
              detection={detection}
              settings={settings}
              reuseSessionPseudonyms={reuseSessionPseudonyms}
              onToggleReusePseudonyms={setReuseSessionPseudonyms}
              onToggleCategory={toggleCategory}
              onSelectMode={setRedactionMode}
              onUpdateSettings={updateSettings}
              onRescan={runSanitizationNow}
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
              onExplainRule={(type) => setExplainingEntity(type)}
            />
          </div>

          <div className="lg:col-span-4">
            <OutputAuditPanel
              documentState={documentState}
              detection={detection}
              redaction={redaction}
              sanitizedCsvData={sanitizedCsvData}
              redactionMode={settings.mode}
              lastExportAt={lastExportAt}
              onDownload={() => void handleDownload()}
            />
          </div>
        </div>

        <Card
          padding="sm"
          className="bg-[#EFECE4]/80 dark:bg-[#1E201B] border-[#DDD7C8] dark:border-[#2B2E26]"
        >
          <div className="flex items-start gap-2.5 text-xs text-[#5C5A52] dark:text-[#A3A093]">
            <AlertTriangle
              className="h-4 w-4 text-[#4A5D3F] dark:text-[#8FA97E] shrink-0 mt-0.5"
              aria-hidden="true"
            />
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
