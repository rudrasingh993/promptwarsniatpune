import type { CandidateMatch } from "../types/entities";
import { isValidGstinChecksum } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 15-character Indian GSTIN identifiers validated via Mod-36 check digit.
 */
export function detectGstin(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "GSTIN",
    regex: /[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z][Zz][0-9A-Za-z]/g,
    normalize: (raw) => raw.toUpperCase(),
    validate: (_raw, normalized) => isValidGstinChecksum(normalized),
  });
}
