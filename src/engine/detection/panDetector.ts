import type { CandidateMatch } from "../types/entities";
import { isValidPanFormat } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 10-character Indian PAN-format identifiers with alphanumeric boundary checks.
 */
export function detectPan(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "PAN",
    regex: /[A-Za-z]{5}[0-9]{4}[A-Za-z]/g,
    normalize: (raw) => raw.toUpperCase(),
    validate: (_raw, normalized) => isValidPanFormat(normalized),
    confidence: (raw, normalized) => (raw === normalized ? "HIGH" : "MEDIUM"),
  });
}
