import type { CandidateMatch } from "../types/entities";
import { isValidGstinChecksum } from "../validation/formatValidation";

const GSTIN_CANDIDATE_REGEX = /[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z][Zz][0-9A-Za-z]/g;

export function detectGstin(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  GSTIN_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = GSTIN_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if ((prevChar && /[A-Za-z0-9]/.test(prevChar)) || (nextChar && /[A-Za-z0-9]/.test(nextChar))) {
      continue;
    }

    const upper = raw.toUpperCase();
    if (!isValidGstinChecksum(upper)) {
      continue;
    }

    matches.push({
      type: "GSTIN",
      value: raw,
      normalizedValue: upper,
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
