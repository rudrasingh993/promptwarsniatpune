import type { CandidateMatch } from "../types/entities";
import { isValidEmailFormat } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects email addresses while stripping trailing punctuation and ensuring clean word boundaries.
 */
export function detectEmails(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "EMAIL",
    regex: /[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g,
    transformRaw: (raw) => raw.replace(/[.,;:!?)'"\]]+$/, ""),
    prevBoundary: /[A-Za-z0-9_]/,
    nextBoundary: /[A-Za-z0-9_]/,
    normalize: (raw) => raw.toLowerCase(),
    validate: (raw) => isValidEmailFormat(raw),
  });
}
