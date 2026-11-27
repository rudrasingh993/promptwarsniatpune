import type { CandidateMatch } from "../types/entities";
import { normalizeIndianPhoneDigits } from "../validation/formatValidation";

// Matches Indian mobile representations:
// 9876543210, +91 9876543210, +91-9876543210, 91 9876543210, 09876543210, +91 90000 00001
const PHONE_CANDIDATE_REGEX =
  /(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}|(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{2}[\s-]?\d{3}[\s-]?\d{4}/g;

export function detectIndianPhones(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  PHONE_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = PHONE_CANDIDATE_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    // Guard against matching inside longer numbers, hyphenated dates/IDs, or alphanumeric words
    if (prevChar && /[A-Za-z0-9+]/.test(prevChar)) {
      continue;
    }
    if (nextChar && /[A-Za-z0-9]/.test(nextChar)) {
      continue;
    }
    // Avoid matching sequences separated immediately by '-' or '.' to adjacent digits (e.g. card/IP/date fragments)
    if (prevChar === "-" || prevChar === ".") {
      const beforeSep = start >= 2 ? text[start - 2] : undefined;
      if (beforeSep && /\d/.test(beforeSep)) {
        continue;
      }
    }
    if (nextChar === "-" || nextChar === ".") {
      const afterSep = end + 1 < text.length ? text[end + 1] : undefined;
      if (afterSep && /\d/.test(afterSep)) {
        continue;
      }
    }

    const normalized = normalizeIndianPhoneDigits(raw);
    if (!normalized) {
      continue;
    }

    matches.push({
      type: "PHONE",
      value: raw,
      normalizedValue: normalized,
      start,
      end,
      confidence: raw.includes("+91") || raw.startsWith("91") ? "HIGH" : "MEDIUM",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
