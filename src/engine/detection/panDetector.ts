import type { CandidateMatch } from "../types/entities";
import { isValidPanFormat } from "../validation/formatValidation";

const PAN_CANDIDATE_REGEX = /[A-Za-z]{5}[0-9]{4}[A-Za-z]/g;

export function detectPan(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  PAN_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = PAN_CANDIDATE_REGEX.exec(text)) !== null) {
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

    const upper = raw.toUpperCase();
    if (!isValidPanFormat(upper)) {
      continue;
    }

    matches.push({
      type: "PAN",
      value: raw,
      normalizedValue: upper,
      start,
      end,
      confidence: raw === upper ? "HIGH" : "MEDIUM",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
