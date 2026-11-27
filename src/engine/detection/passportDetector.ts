import type { CandidateMatch } from "../types/entities";
import { isValidIndianPassport } from "../validation/formatValidation";

// Indian Passport: 1 letter (excluding Q, X, Z), non-zero digit, 5 digits, non-zero trailing digit
const PASSPORT_CANDIDATE_REGEX = /[A-PR-WYa-pr-wy][1-9]\d\s?\d{4}[1-9]/g;

export function detectPassports(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  PASSPORT_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = PASSPORT_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if ((prevChar && /[A-Za-z0-9]/.test(prevChar)) || (nextChar && /[A-Za-z0-9]/.test(nextChar))) {
      continue;
    }

    if (!isValidIndianPassport(raw)) {
      continue;
    }

    matches.push({
      type: "PASSPORT",
      value: raw,
      normalizedValue: raw.replace(/\s+/g, "").toUpperCase(),
      start,
      end,
      confidence: "MEDIUM",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
