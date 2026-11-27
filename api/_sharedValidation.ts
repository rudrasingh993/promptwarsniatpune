import type { VercelRequest, VercelResponse } from "@vercel/node";
import type { ZodSchema } from "zod";

/**
 * Forbidden request body keys that must never reach optional Google Cloud / Gemini endpoints.
 */
export const FORBIDDEN_DOCUMENT_FIELDS = [
  "document",
  "text",
  "content",
  "file",
  "filename",
  "detectedValues",
  "matches",
  "prompt",
  "rawText",
  "sanitizedText",
  "pseudonymMap",
] as const;

/**
 * Validates that an incoming POST payload is a plain object, contains no forbidden
 * document/PII fields, and strictly satisfies the provided Zod schema.
 */
export function validateMetadataPostBody<T>(
  req: VercelRequest,
  res: VercelResponse,
  schema: ZodSchema<T>
): T | null {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    res.status(400).json({ success: false, error: "INVALID_REQUEST_BODY" });
    return null;
  }

  for (const forbiddenKey of FORBIDDEN_DOCUMENT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, forbiddenKey)) {
      res.status(400).json({
        success: false,
        error: "FORBIDDEN_DOCUMENT_FIELD",
      });
      return null;
    }
  }

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: "VALIDATION_ERROR",
    });
    return null;
  }

  return parsed.data;
}
