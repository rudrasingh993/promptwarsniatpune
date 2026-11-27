import { useState } from "react";
import { ShieldAlert, SlidersHorizontal, ListChecks } from "lucide-react";
import type { DetectionResult, EntityType, RedactionMode } from "../../engine/types/entities";
import type { RedactionSettings } from "../../schemas/redaction.schema";
import { Card } from "../common/Card";
import { Tabs } from "../common/Tabs";
import { EmptyState } from "../common/EmptyState";
import { DetectionToolbar } from "../detection/DetectionToolbar";
import { DetectionCategoryList } from "../detection/DetectionCategoryList";
import { DetectionResultCard } from "../detection/DetectionResultCard";
import { EntityCounter } from "../detection/EntityHighlight";
import { RedactionModeSelector } from "../redaction/RedactionModeSelector";
import { MaskConfiguration } from "../redaction/MaskConfiguration";

type CenterTab = "redaction" | "categories" | "entities";

interface DetectionRedactionPanelProps {
  hasDocument: boolean;
  isDeferredPending: boolean;
  detection: DetectionResult | null;
  settings: RedactionSettings;
  reuseSessionPseudonyms: boolean;
  onToggleReusePseudonyms: (val: boolean) => void;
  onToggleCategory: (cat: EntityType) => void;
  onSelectMode: (mode: RedactionMode) => void;
  onUpdateSettings: (patch: Partial<RedactionSettings>) => void;
  onRescan: () => void;
  onResetPseudonyms: () => void;
  onApplyRedaction: () => void;
  onExplainRule: (type: EntityType) => void;
}

/**
 * Center workspace panel hosting PII category toggles, match inspection,
 * redaction mode selection, and masking configuration.
 */
export function DetectionRedactionPanel({
  hasDocument,
  isDeferredPending,
  detection,
  settings,
  reuseSessionPseudonyms,
  onToggleReusePseudonyms,
  onToggleCategory,
  onSelectMode,
  onUpdateSettings,
  onRescan,
  onResetPseudonyms,
  onApplyRedaction,
  onExplainRule,
}: DetectionRedactionPanelProps) {
  const [centerTab, setCenterTab] = useState<CenterTab>("redaction");

  return (
    <Card padding="md" className="space-y-4">
      <div>
        <h2 className="text-sm font-bold text-[#141413] dark:text-[#F4F1EA]">
          2. Detection &amp; Redaction Controls
        </h2>
        <p className="text-xs text-[#5C5A52] dark:text-[#A3A093]">
          Configure entities, checksum validation, and masking mode
        </p>
      </div>

      <DetectionToolbar
        durationMs={detection?.durationMs}
        onRescan={onRescan}
        hasDocument={hasDocument}
      />

      {isDeferredPending && (
        <p className="text-[11px] font-medium text-[#4A5D3F] dark:text-[#8FA97E]" role="status">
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
          <RedactionModeSelector selectedMode={settings.mode} onSelect={onSelectMode} />
          <MaskConfiguration
            settings={settings}
            onUpdate={onUpdateSettings}
            reuseSessionPseudonyms={reuseSessionPseudonyms}
            onToggleReusePseudonyms={onToggleReusePseudonyms}
            onResetPseudonyms={onResetPseudonyms}
            onApplyRedaction={onApplyRedaction}
            hasDocument={hasDocument}
          />
        </div>
      )}

      {centerTab === "categories" && (
        <DetectionCategoryList
          enabledCategories={settings.enabledCategories}
          onToggle={onToggleCategory}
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
                  ? "No enabled PII patterns matched, or numeric candidates failed Luhn/checksum validation."
                  : "Load sample data or paste text on the left to inspect matches."
              }
            />
          ) : (
            detection.entities.map((entity, idx) => (
              <DetectionResultCard
                key={entity.id}
                entity={entity}
                index={idx}
                onExplainRule={onExplainRule}
              />
            ))
          )}
        </div>
      )}
    </Card>
  );
}
