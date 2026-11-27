import type { CandidateMatch } from "../types/entities";
import { isValidLuhn } from "../validation/luhn";

// Context-aware 15-digit IMEI detection (avoids false positives on arbitrary numbers and Amex cards)
const IMEI_CONTEXT_REGEX = /\bIMEI(?:\s*(?:No\.?|Number|ID))?[:\s#-]*(\d{15})\b/gi;

export function detectImeiNumbers(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  IMEI_CONTEXT_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IMEI_CONTEXT_REGEX.exec(text)) !== null) {
    const imeiDigits = match[1];
    if (!imeiDigits) continue;

    const offsetInMatch = match[0].lastIndexOf(imeiDigits);
    const start = match.index + offsetInMatch;
    const end = start + imeiDigits.length;

    if (!isValidLuhn(imeiDigits)) {
      continue;
    }

    matches.push({
      type: "IMEI",
      value: imeiDigits,
      normalizedValue: imeiDigits,
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
