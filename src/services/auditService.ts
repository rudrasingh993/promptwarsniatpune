import { v4 as uuidv4 } from "uuid";
import { AuditRecordSchema, type AuditRecord, type SourceType } from "../schemas/settings.schema";
import type { DetectionStats, RedactionMode } from "../engine/types/entities";
import {
  clearAuditRecords,
  deleteAuditRecord,
  listAuditRecords,
  putAuditRecord,
} from "./localStorageService";

export interface CreateAuditInput {
  sourceType: SourceType;
  redactionMode: RedactionMode;
  stats: DetectionStats;
  replacementCount: number;
  successfulExport: boolean;
}

export async function recordAuditSummary(input: CreateAuditInput): Promise<AuditRecord> {
  const record: AuditRecord = AuditRecordSchema.parse({
    id: uuidv4(),
    createdAt: Date.now(),
    sourceType: input.sourceType,
    redactionMode: input.redactionMode,
    totalOccurrences: input.stats.totalOccurrences,
    uniqueEntities: input.stats.uniqueEntities,
    counts: { ...input.stats.countsByCategory },
    replacementCount: input.replacementCount,
    successfulExport: input.successfulExport,
  });

  await putAuditRecord(record);
  return record;
}

export async function fetchAuditHistory(): Promise<AuditRecord[]> {
  return listAuditRecords();
}

export async function removeAuditRecord(id: string): Promise<void> {
  await deleteAuditRecord(id);
}

export async function clearAllAuditHistory(): Promise<void> {
  await clearAuditRecords();
}
