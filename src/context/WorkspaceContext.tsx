import React, {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { v4 as uuidv4 } from "uuid";
import type {
  EntityType,
  PseudonymMap,
  RedactionMode,
} from "../engine/types/entities";
import type { RedactionSettings } from "../schemas/redaction.schema";
import { RedactionSettingsSchema } from "../schemas/redaction.schema";
import type { DocumentState, ParsedCsvData } from "../types/application";
import { detectPII } from "../engine/detection";
import { applyOffsetReplacements, createEmptyPseudonymMap } from "../engine/redaction";
import { parseCsvContent, processCsvDocument } from "../services/csvService";
import {
  loadRedactionSettingsSync,
  saveRedactionSettingsSync,
  saveUserPreferences,
} from "../services/localStorageService";
import { recordAuditSummary } from "../services/auditService";
import { exportSanitizedDocument } from "../services/exportService";
import { addPromptLogEntry } from "../services/promptLogService";
import { syncAggregateAuditToCloud } from "../services/googleCloudService";
import { SAMPLE_DEMO_DOCUMENT, SAMPLE_PRESETS, type SamplePreset } from "../data/sampleData";
import { DEFAULT_REDACTION_SETTINGS } from "../utils/constants";
import { getEnabledCategoriesList } from "../utils/helpers";
import { useTheme } from "../hooks/useTheme";
import { WorkspaceContext } from "./workspaceStore";

const EMPTY_DOCUMENT: DocumentState = {
  rawText: "",
  sourceType: "TEXT",
  fileName: null,
  fileSizeBytes: null,
  csvData: null,
  loadedAt: null,
};

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [sessionId, setSessionId] = useState<string>(() => uuidv4());
  const [documentState, setDocumentState] = useState<DocumentState>(EMPTY_DOCUMENT);
  const [settings, setSettings] = useState<RedactionSettings>(loadRedactionSettingsSync);
  const [reuseSessionPseudonyms, setReuseSessionPseudonyms] = useState<boolean>(false);
  const [lastExportAt, setLastExportAt] = useState<number | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const [manualTrigger, setManualTrigger] = useState<number>(0);

  // Defer heavy PII scanning when typing into large documents to keep UI responsive
  const deferredDocument = useDeferredValue(documentState);
  const isDeferredPending = deferredDocument.rawText !== documentState.rawText;

  const sessionPseudonymMapRef = useRef<PseudonymMap>(createEmptyPseudonymMap());
  const lastLoggedSignatureRef = useRef<string>("");

  const persistSettings = useCallback(
    (next: RedactionSettings) => {
      const validated = RedactionSettingsSchema.parse(next);
      setSettings(validated);
      saveRedactionSettingsSync(validated);
      void saveUserPreferences({
        id: "default",
        theme,
        defaultRedactionMode: validated.mode,
        enabledCategories: getEnabledCategoriesList(validated.enabledCategories),
        retainHistory: validated.retainLocalHistory,
        updatedAt: Date.now(),
      });
    },
    [theme]
  );

  const updateSettings = useCallback(
    (updater: Partial<RedactionSettings>) => {
      persistSettings({
        ...settings,
        ...updater,
      });
    },
    [persistSettings, settings]
  );

  const toggleCategory = useCallback(
    (category: EntityType) => {
      persistSettings({
        ...settings,
        enabledCategories: {
          ...settings.enabledCategories,
          [category]: !settings.enabledCategories[category],
        },
      });
    },
    [persistSettings, settings]
  );

  const setRedactionMode = useCallback(
    (mode: RedactionMode) => {
      persistSettings({
        ...settings,
        mode,
      });
    },
    [persistSettings, settings]
  );

  const resetAllSettingsToDefaults = useCallback(() => {
    persistSettings(DEFAULT_REDACTION_SETTINGS);
  }, [persistSettings]);

  const setRawText = useCallback((rawText: string) => {
    setLastError(null);
    setDocumentState((prev) => {
      if (prev.sourceType === "CSV") {
        if (!rawText.trim()) {
          return { ...EMPTY_DOCUMENT };
        }
        try {
          const parsed = parseCsvContent(rawText);
          return {
            ...prev,
            rawText,
            csvData: parsed,
            loadedAt: Date.now(),
          };
        } catch {
          return {
            ...prev,
            rawText,
            sourceType: "TEXT",
            csvData: null,
            loadedAt: Date.now(),
          };
        }
      }

      return {
        rawText,
        sourceType: prev.fileName ? prev.sourceType : "TEXT",
        fileName: prev.fileName,
        fileSizeBytes: prev.fileSizeBytes,
        csvData: null,
        loadedAt: rawText ? Date.now() : null,
      };
    });
  }, []);

  const loadUploadedDocument = useCallback(
    (params: {
      content: string;
      fileName: string;
      fileSizeBytes: number;
      sourceType: "TXT" | "CSV";
    }) => {
      setLastError(null);
      if (!reuseSessionPseudonyms) {
        sessionPseudonymMapRef.current = createEmptyPseudonymMap();
        setSessionId(uuidv4());
      }

      let csvData: ParsedCsvData | null = null;
      if (params.sourceType === "CSV") {
        try {
          csvData = parseCsvContent(params.content);
        } catch (err) {
          setLastError(err instanceof Error ? err.message : "Failed to parse CSV file.");
          return;
        }
      }

      setDocumentState({
        rawText: params.content,
        sourceType: params.sourceType,
        fileName: params.fileName,
        fileSizeBytes: params.fileSizeBytes,
        csvData,
        loadedAt: Date.now(),
      });
    },
    [reuseSessionPseudonyms]
  );

  const removeUploadedFile = useCallback(() => {
    setLastError(null);
    sessionPseudonymMapRef.current = createEmptyPseudonymMap();
    setSessionId(uuidv4());
    setDocumentState(EMPTY_DOCUMENT);
  }, []);

  const loadSampleData = useCallback(() => {
    setLastError(null);
    if (!reuseSessionPseudonyms) {
      sessionPseudonymMapRef.current = createEmptyPseudonymMap();
      setSessionId(uuidv4());
    }
    setDocumentState({
      rawText: SAMPLE_DEMO_DOCUMENT,
      sourceType: "TEXT",
      fileName: null,
      fileSizeBytes: null,
      csvData: null,
      loadedAt: Date.now(),
    });
  }, [reuseSessionPseudonyms]);

  const loadSamplePreset = useCallback(
    (presetId: SamplePreset["id"]) => {
      const preset = SAMPLE_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      setLastError(null);
      if (!reuseSessionPseudonyms) {
        sessionPseudonymMapRef.current = createEmptyPseudonymMap();
        setSessionId(uuidv4());
      }

      if (preset.sourceType === "CSV") {
        const csvData = parseCsvContent(preset.content);
        setDocumentState({
          rawText: preset.content,
          sourceType: "CSV",
          fileName: preset.fileName,
          fileSizeBytes: new Blob([preset.content]).size,
          csvData,
          loadedAt: Date.now(),
        });
        return;
      }

      setDocumentState({
        rawText: preset.content,
        sourceType: preset.fileName ? "TXT" : "TEXT",
        fileName: preset.fileName,
        fileSizeBytes: preset.fileName ? new Blob([preset.content]).size : null,
        csvData: null,
        loadedAt: Date.now(),
      });
    },
    [reuseSessionPseudonyms]
  );

  const resetPseudonymMappings = useCallback(() => {
    sessionPseudonymMapRef.current = createEmptyPseudonymMap();
    setSessionId(uuidv4());
    setManualTrigger((n) => n + 1);
  }, []);

  const clearSession = useCallback(() => {
    setLastError(null);
    setLastExportAt(null);
    sessionPseudonymMapRef.current = createEmptyPseudonymMap();
    lastLoggedSignatureRef.current = "";
    setSessionId(uuidv4());
    setDocumentState(EMPTY_DOCUMENT);
  }, []);

  const runSanitizationNow = useCallback(() => {
    setManualTrigger((n) => n + 1);
  }, []);

  const computed = useMemo(() => {
    void manualTrigger;
    if (!deferredDocument.rawText) {
      return {
        detection: null,
        redaction: null,
        sanitizedCsvData: null,
      };
    }

    const baseMap = reuseSessionPseudonyms
      ? sessionPseudonymMapRef.current
      : createEmptyPseudonymMap();

    if (deferredDocument.sourceType === "CSV" && deferredDocument.csvData) {
      const bundle = processCsvDocument(deferredDocument.csvData, settings, baseMap);
      if (reuseSessionPseudonyms) {
        sessionPseudonymMapRef.current = bundle.redaction.pseudonymMap;
      }
      return {
        detection: bundle.detection,
        redaction: bundle.redaction,
        sanitizedCsvData: bundle.sanitizedCsvData,
      };
    }

    const detection = detectPII(deferredDocument.rawText, settings.enabledCategories);
    const redaction = applyOffsetReplacements(
      deferredDocument.rawText,
      detection.entities,
      settings,
      baseMap
    );

    if (reuseSessionPseudonyms) {
      sessionPseudonymMapRef.current = redaction.pseudonymMap;
    }

    return {
      detection,
      redaction,
      sanitizedCsvData: null,
    };
  }, [deferredDocument, settings, reuseSessionPseudonyms, manualTrigger]);

  useEffect(() => {
    if (!computed.detection || !settings.retainLocalHistory) return;
    if (computed.detection.stats.totalOccurrences === 0) return;

    const signature = `${sessionId}:${deferredDocument.rawText.length}:${computed.detection.stats.totalOccurrences}:${settings.mode}`;
    if (signature === lastLoggedSignatureRef.current) return;
    lastLoggedSignatureRef.current = signature;

    void addPromptLogEntry({
      source: "LOCAL_DETECTION",
      templateId: "local-pii-engine",
      templateVersion: "1.0.0",
      task: "local_detection_scan",
      model: "deterministic-client-engine",
      status: "SUCCESS",
      durationMs: Math.round(computed.detection.durationMs),
      responseSummary: `Scanned ${deferredDocument.sourceType} locally: ${computed.detection.stats.totalOccurrences} occurrences (${computed.detection.stats.uniqueEntities} unique). Mode: ${settings.mode}.`,
    });
  }, [
    computed.detection,
    deferredDocument.rawText.length,
    deferredDocument.sourceType,
    sessionId,
    settings.mode,
    settings.retainLocalHistory,
  ]);

  const exportCurrentDocument = useCallback(async () => {
    if (!computed.redaction || !computed.detection) {
      return null;
    }

    const format: "TXT" | "CSV" = deferredDocument.sourceType === "CSV" ? "CSV" : "TXT";
    const result = exportSanitizedDocument({
      format,
      sanitizedText: computed.redaction.sanitizedText,
      sanitizedCsvData: computed.sanitizedCsvData,
      redactionMode: settings.mode,
      totalOccurrences: computed.detection.stats.totalOccurrences,
      uniqueEntities: computed.detection.stats.uniqueEntities,
      replacementCount: computed.redaction.replacementCount,
    });

    setLastExportAt(result.exportedAt);

    let cloudSynced = false;
    if (settings.retainLocalHistory) {
      const auditRecord = await recordAuditSummary({
        sourceType: deferredDocument.sourceType,
        redactionMode: settings.mode,
        stats: computed.detection.stats,
        replacementCount: computed.redaction.replacementCount,
        successfulExport: true,
      });

      if (settings.syncAuditToGoogleCloud) {
        const cloudRes = await syncAggregateAuditToCloud(auditRecord);
        cloudSynced = cloudRes.synced;
      }
    }

    return { ...result, cloudSynced };
  }, [
    computed.detection,
    computed.redaction,
    computed.sanitizedCsvData,
    deferredDocument.sourceType,
    settings.mode,
    settings.retainLocalHistory,
    settings.syncAuditToGoogleCloud,
  ]);

  return (
    <WorkspaceContext.Provider
      value={{
        sessionId,
        documentState,
        settings,
        detection: computed.detection,
        redaction: computed.redaction,
        sanitizedCsvData: computed.sanitizedCsvData,
        reuseSessionPseudonyms,
        setReuseSessionPseudonyms,
        setRawText,
        loadUploadedDocument,
        removeUploadedFile,
        loadSampleData,
        loadSamplePreset,
        clearSession,
        updateSettings,
        toggleCategory,
        setRedactionMode,
        runSanitizationNow,
        resetPseudonymMappings,
        resetAllSettingsToDefaults,
        exportCurrentDocument,
        lastExportAt,
        lastError,
        isDeferredPending,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
