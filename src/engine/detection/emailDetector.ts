import type { CandidateMatch } from "../types/entities";
import { isValidEmailFormat } from "../validation/formatValidation";

const EMAIL_CANDIDATE_REGEX =
  /[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;

export function detectEmails(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  EMAIL_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = EMAIL_CANDIDATE_REGEX.exec(text)) !== null) {
    let raw = match[0];
    const start = match.index;

    // Strip trailing sentence punctuation that regex might include if domain ended with dots
    raw = raw.replace(/[.,;:!?)'"\]]+$/, "");
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    // Ensure clean boundaries (e.g. not glued to alphanumeric before or after)
    if (prevChar && /[A-Za-z0-9_]/.test(prevChar)) {
      continue;
    }
    if (nextChar && /[A-Za-z0-9_]/.test(nextChar)) {
      continue;
    }

    if (!isValidEmailFormat(raw)) {
      continue;
    }

    matches.push({
      type: "EMAIL",
      value: raw,
      normalizedValue: raw.toLowerCase(),
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
