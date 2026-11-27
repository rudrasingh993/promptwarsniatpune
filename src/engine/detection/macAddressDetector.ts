import type { CandidateMatch } from "../types/entities";
import { isValidMacAddress } from "../validation/formatValidation";

const MAC_CANDIDATE_REGEX = /(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}/g;

export function detectMacAddresses(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  MAC_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = MAC_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if ((prevChar && /[A-Za-z0-9:-]/.test(prevChar)) || (nextChar && /[A-Za-z0-9:-]/.test(nextChar))) {
      continue;
    }

    if (!isValidMacAddress(raw)) {
      continue;
    }

    matches.push({
      type: "MAC_ADDRESS",
      value: raw,
      normalizedValue: raw.replace(/-/g, ":").toLowerCase(),
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
