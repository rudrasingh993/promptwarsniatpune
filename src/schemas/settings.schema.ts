import { z } from "zod";
import { EntityTypeSchema } from "./entity.schema";
import { RedactionModeSchema } from "./redaction.schema";

export const ThemePreferenceSchema = z.enum(["light", "dark", "system"]);
export type ThemePreference = z.infer<typeof ThemePreferenceSchema>;

export const SourceTypeSchema = z.enum(["TEXT", "TXT", "CSV"]);
export type SourceType = z.infer<typeof SourceTypeSchema>;

export const FileMetadataSchema = z
  .object({
    extension: z.enum([".txt", ".csv"]),
    mimeType: z.string().max(120),
    sizeBytes: z
      .number()
      .int()
      .nonnegative()
      .max(10 * 1024 * 1024),
    sourceType: z.enum(["TXT", "CSV"]),
  })
  .strict();

export const ExportMetadataSchema = z
  .object({
    format: z.enum(["TXT", "CSV"]),
    safeFilename: z.enum(["sanitized-output.txt", "sanitized-output.csv"]),
    redactionMode: RedactionModeSchema,
    totalOccurrences: z.number().int().nonnegative(),
    uniqueEntities: z.number().int().nonnegative(),
    replacementCount: z.number().int().nonnegative(),
    exportedAt: z.number().int().positive(),
  })
  .strict();

export const AuditRecordSchema = z
  .object({
    id: z.string().min(1),
    createdAt: z.number().int().positive(),
    sourceType: SourceTypeSchema,
    redactionMode: RedactionModeSchema,
    totalOccurrences: z.number().int().nonnegative(),
    uniqueEntities: z.number().int().nonnegative(),
    counts: z.record(EntityTypeSchema, z.number().int().nonnegative()),
    replacementCount: z.number().int().nonnegative(),
    successfulExport: z.boolean(),
  })
  .strict();

export type AuditRecord = z.infer<typeof AuditRecordSchema>;

export const UserPreferencesSchema = z
  .object({
    id: z.literal("default"),
    theme: ThemePreferenceSchema,
    defaultRedactionMode: RedactionModeSchema,
    enabledCategories: z.array(EntityTypeSchema),
    retainHistory: z.boolean(),
    updatedAt: z.number().int().positive(),
  })
  .strict();

export type UserPreferences = z.infer<typeof UserPreferencesSchema>;
