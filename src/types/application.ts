import type { DetectionResult, RedactionResult } from "../engine/types/entities";
import type { SourceType } from "../schemas/settings.schema";

export interface ParsedCsvData {
  headers: string[];
  rows: string[][];
  hasHeaders: boolean;
  delimiter: string;
}

export interface DocumentState {
  rawText: string;
  sourceType: SourceType;
  fileName: string | null;
  fileSizeBytes: number | null;
  csvData: ParsedCsvData | null;
  loadedAt: number | null;
}

export interface WorkspaceSessionState {
  sessionId: string;
  document: DocumentState;
  detection: DetectionResult | null;
  redaction: RedactionResult | null;
  sanitizedCsvData: ParsedCsvData | null;
  isProcessing: boolean;
  lastError: string | null;
}

export interface ToastMessage {
  id: string;
  type: "success" | "info" | "warning" | "error";
  title: string;
  description?: string;
}
