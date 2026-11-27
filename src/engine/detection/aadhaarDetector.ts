import type { CandidateMatch } from "../types/entities";
import { isValidAadhaarFormat } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 12-digit Aadhaar-format identifiers while avoiding substrings of 16-digit card numbers.
 */
export function detectAadhaar(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "AADHAAR",
    regex: /\d{4}(?:[\s-]\d{4}){2}|\d{12}/g,
    normalize: (raw) => raw.replace(/\D/g, ""),
    validate: (_raw, normalized, fullText, start, end) => {
      const prevChar = start > 0 ? fullText[start - 1] : undefined;
      const nextChar = end < fullText.length ? fullText[end] : undefined;

      if (
        (prevChar === " " || prevChar === "-") &&
        start >= 2 &&
        /\d/.test(fullText[start - 2] ?? "")
      ) {
        return false;
      }
      if (
        (nextChar === " " || nextChar === "-") &&
        end + 1 < fullText.length &&
        /\d/.test(fullText[end + 1] ?? "")
      ) {
        return false;
      }

      return isValidAadhaarFormat(normalized);
    },
  });
}
