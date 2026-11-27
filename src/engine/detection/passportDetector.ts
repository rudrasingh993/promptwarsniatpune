import type { CandidateMatch } from "../types/entities";
import { isValidIndianPassport } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 8-character Indian Passport-format identifiers.
 */
export function detectPassports(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "PASSPORT",
    regex: /[A-PR-WYa-pr-wy][1-9]\d\s?\d{4}[1-9]/g,
    normalize: (raw) => raw.replace(/\s+/g, "").toUpperCase(),
    validate: (raw) => isValidIndianPassport(raw),
    confidence: () => "MEDIUM",
  });
}
