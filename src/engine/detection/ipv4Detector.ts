import type { CandidateMatch } from "../types/entities";
import { isValidIPv4, normalizeIPv4 } from "../validation/ipValidation";

const IPV4_CANDIDATE_REGEX = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g;

export function detectIPv4(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  IPV4_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IPV4_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    // Prevent partial matches inside longer dotted sequences (e.g. 1.2.3.4.5) or OIDs
    if (prevChar === "." || (prevChar && /[A-Za-z0-9]/.test(prevChar))) {
      continue;
    }
    if (nextChar === "." || (nextChar && /[A-Za-z0-9]/.test(nextChar))) {
      continue;
    }

    if (!isValidIPv4(raw)) {
      continue;
    }

    matches.push({
      type: "IPV4",
      value: raw,
      normalizedValue: normalizeIPv4(raw),
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
