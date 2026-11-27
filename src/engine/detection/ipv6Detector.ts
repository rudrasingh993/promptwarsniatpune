import type { CandidateMatch } from "../types/entities";
import { isValidIPv6, normalizeIPv6 } from "../validation/ipValidation";

// Extracts potential IPv6 tokens containing at least two colons; ipaddr.js validates strictly
const IPV6_CANDIDATE_REGEX =
  /(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?:\.\d{1,3}){0,3}(?:%[A-Za-z0-9._-]+)?/g;

export function detectIPv6(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  IPV6_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = IPV6_CANDIDATE_REGEX.exec(text)) !== null) {
    let raw = match[0];
    const start = match.index;

    // Trim trailing dot/colon if sentence punctuation got attached unless it ends with ::
    if (raw.endsWith(".") && !/\.\d{1,3}$/.test(raw)) {
      raw = raw.slice(0, -1);
    }
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    if (prevChar && /[A-Za-z0-9:]/.test(prevChar)) {
      continue;
    }
    if (nextChar && /[A-Za-z0-9:]/.test(nextChar)) {
      continue;
    }

    // Must contain at least two colons to be an IPv6 address
    const colonCount = (raw.match(/:/g) ?? []).length;
    if (colonCount < 2) {
      continue;
    }

    if (!isValidIPv6(raw)) {
      continue;
    }

    matches.push({
      type: "IPV6",
      value: raw,
      normalizedValue: normalizeIPv6(raw),
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
