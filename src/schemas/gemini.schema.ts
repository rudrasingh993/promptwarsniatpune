import { z } from "zod";
import { EntityTypeSchema } from "./entity.schema";
import { RedactionModeSchema } from "./redaction.schema";

export const GeminiLocaleSchema = z.enum(["en", "hi"]);
export type GeminiLocale = z.infer<typeof GeminiLocaleSchema>;

export const GeminiRequestSchema = z
  .object({
    task: z.literal("explain_rule"),
    entityType: EntityTypeSchema,
    redactionMode: RedactionModeSchema,
    locale: GeminiLocaleSchema,
  })
  .strict();

export type GeminiRequest = z.infer<typeof GeminiRequestSchema>;

export const GeminiResponseSchema = z
  .object({
    title: z.string().min(1).max(120),
    explanation: z.string().min(1).max(2000),
    detectionMethod: z.string().min(1).max(1000),
    privacyRecommendation: z.string().min(1).max(1000),
    limitations: z.string().min(1).max(1000),
  })
  .strict();

export type GeminiExplanation = z.infer<typeof GeminiResponseSchema>;

export const PromptLogSchema = z
  .object({
    id: z.string().min(1),
    createdAt: z.number().int().positive(),
    source: z.enum(["GEMINI", "LOCAL_DETECTION", "LOCAL_FALLBACK"]),
    templateId: z.string().min(1).max(100),
    templateVersion: z.string().min(1).max(30),
    task: z.string().min(1).max(80),
    model: z.string().min(1).max(100),
    status: z.enum(["SUCCESS", "ERROR", "FALLBACK"]),
    durationMs: z.number().nonnegative().optional(),
    responseSummary: z.string().max(400).optional(),
  })
  .strict();

export type PromptLog = z.infer<typeof PromptLogSchema>;
