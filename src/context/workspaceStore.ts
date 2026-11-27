import { createContext, useContext } from "react";
import type {
  DetectionResult,
  EntityType,
  RedactionMode,
  RedactionResult,
} from "../engine/types/entities";
import type { RedactionSettings } from "../schemas/redaction.schema";
import type { DocumentState, ParsedCsvData } from "../types/application";

import type { SamplePreset } from "../data/sampleData";

export interface WorkspaceContextValue {
  sessionId: string;
  documentState: DocumentState;
  settings: RedactionSettings;
  detection: DetectionResult | null;
  redaction: RedactionResult | null;
  sanitizedCsvData: ParsedCsvData | null;
  reuseSessionPseudonyms: boolean;
  setReuseSessionPseudonyms: (reuse: boolean) => void;
  setRawText: (text: string) => void;
  loadUploadedDocument: (params: {
    content: string;
    fileName: string;
    fileSizeBytes: number;
    sourceType: "TXT" | "CSV";
  }) => void;
  removeUploadedFile: () => void;
  loadSampleData: () => void;
  loadSamplePreset: (presetId: SamplePreset["id"]) => void;
  clearSession: () => void;
  updateSettings: (updater: Partial<RedactionSettings>) => void;
  toggleCategory: (category: EntityType) => void;
  setRedactionMode: (mode: RedactionMode) => void;
  runSanitizationNow: () => void;
  resetPseudonymMappings: () => void;
  resetAllSettingsToDefaults: () => void;
  exportCurrentDocument: () => Promise<{
    filename: string;
    exportedAt: number;
    cloudSynced?: boolean;
  } | null>;
  lastExportAt: number | null;
  lastError: string | null;
  isDeferredPending: boolean;
}

export const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
