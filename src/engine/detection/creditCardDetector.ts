import type { CandidateMatch } from "../types/entities";
import { extractDigits, isValidLuhn } from "../validation/luhn";

// Matches contiguous 13-19 digit cards, 4-4-4-4(+optional 1-3 trailing), 4-6-5 Amex, or 4-4-4-1..3
const CREDIT_CARD_CANDIDATE_REGEX =
  /\d{13,19}|\d{4}([\s-])\d{4}\1\d{4}\1\d{4}(?:\1\d{1,3}(?!\d))?|\d{4}([\s-])\d{6}\2\d{5}|\d{4}([\s-])\d{4}\3\d{4}\3\d{1,3}(?!\d)/g;

export interface CreditCardScanResult {
  matches: CandidateMatch[];
  rejectedCount: number;
}

export function detectCreditCards(text: string): CreditCardScanResult {
  const matches: CandidateMatch[] = [];
  let rejectedCount = 0;
  CREDIT_CARD_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = CREDIT_CARD_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    if (prevChar && /[A-Za-z0-9]/.test(prevChar)) {
      continue;
    }
    if (nextChar && /[A-Za-z0-9]/.test(nextChar)) {
      continue;
    }

    if ((prevChar === " " || prevChar === "-") && start >= 2 && /\d/.test(text[start - 2] ?? "")) {
      // Allow preceding space only if it's cleanly separating two distinct 4-digit card blocks
      // Wait: if previous block was also part of a separate card, allow matching; only reject
      // if prevChar is '-' joined to a digit which indicates a longer hyphenated code
      if (prevChar === "-") {
        continue;
      }
    }

    if (/\r|\n/.test(raw)) {
      continue;
    }

    const digits = extractDigits(raw);
    if (digits.length < 13 || digits.length > 19) {
      continue;
    }

    if (!isValidLuhn(digits)) {
      rejectedCount += 1;
      continue;
    }

    matches.push({
      type: "CREDIT_CARD",
      value: raw,
      normalizedValue: digits,
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return { matches, rejectedCount };
}
