import type { CandidateMatch } from "../types/entities";
import { isValidIfscFormat } from "../validation/formatValidation";

const IFSC_CANDIDATE_REGEX = /[A-Za-z]{4}0[A-Za-z0-9]{6}/g;

export function detectIfsc(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  IFSC_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IFSC_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if ((prevChar && /[A-Za-z0-9]/.test(prevChar)) || (nextChar && /[A-Za-z0-9]/.test(nextChar))) {
      continue;
    }

    const upper = raw.toUpperCase();
    if (!isValidIfscFormat(upper)) {
      continue;
    }

    matches.push({
      type: "IFSC",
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
