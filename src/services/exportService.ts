import { ExportMetadataSchema } from "../schemas/settings.schema";
import type { RedactionMode } from "../engine/types/entities";
import type { ParsedCsvData } from "../types/application";
import { downloadTextFile } from "../utils/download";
import { serializeCsvData } from "./csvService";

export interface ExportRequest {
  format: "TXT" | "CSV";
  sanitizedText: string;
  sanitizedCsvData: ParsedCsvData | null;
  redactionMode: RedactionMode;
  totalOccurrences: number;
  uniqueEntities: number;
  replacementCount: number;
}

export function exportSanitizedDocument(req: ExportRequest): {
  filename: "sanitized-output.txt" | "sanitized-output.csv";
  exportedAt: number;
} {
  const filename = req.format === "CSV" ? "sanitized-output.csv" : "sanitized-output.txt";
  const exportedAt = Date.now();

  ExportMetadataSchema.parse({
    format: req.format,
    safeFilename: filename,
    redactionMode: req.redactionMode,
    totalOccurrences: req.totalOccurrences,
    uniqueEntities: req.uniqueEntities,
    replacementCount: req.replacementCount,
    exportedAt,
  });

  if (req.format === "CSV") {
    const csvOutput = req.sanitizedCsvData
      ? serializeCsvData(req.sanitizedCsvData, true)
      : req.sanitizedText;
    downloadTextFile(csvOutput, "sanitized-output.csv", "text/csv;charset=utf-8");
  } else {
    downloadTextFile(req.sanitizedText, "sanitized-output.txt", "text/plain;charset=utf-8");
  }

  return { filename, exportedAt };
}
