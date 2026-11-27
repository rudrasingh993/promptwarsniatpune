import type { CandidateMatch } from "../types/entities";
import { isValidIfscFormat } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 11-character Indian Financial System Code (IFSC) bank identifiers.
 */
export function detectIfsc(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "IFSC",
    regex: /[A-Za-z]{4}0[A-Za-z0-9]{6}/g,
    normalize: (raw) => raw.toUpperCase(),
    validate: (_raw, normalized) => isValidIfscFormat(normalized),
    confidence: (raw, normalized) => (raw === normalized ? "HIGH" : "MEDIUM"),
  });
}
