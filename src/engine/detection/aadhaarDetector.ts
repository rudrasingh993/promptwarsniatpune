import type { CandidateMatch } from "../types/entities";
import { isValidAadhaarFormat } from "../validation/formatValidation";

// Supports 123456789012, 1234 5678 9012, 1234-5678-9012
const AADHAAR_CANDIDATE_REGEX = /\d{4}(?:[\s-]\d{4}){2}|\d{12}/g;

export function detectAadhaar(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  AADHAAR_CANDIDATE_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = AADHAAR_CANDIDATE_REGEX.exec(text)) !== null) {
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

    // Prevent matching the first 12 digits of a 16-digit sequence (e.g. invalid card candidate "1234 5678 9012 3456")
    if ((prevChar === " " || prevChar === "-") && start >= 2 && /\d/.test(text[start - 2] ?? "")) {
      continue;
    }
    if (
      (nextChar === " " || nextChar === "-") &&
      end + 1 < text.length &&
      /\d/.test(text[end + 1] ?? "")
    ) {
      continue;
    }

    const normalized = raw.replace(/\D/g, "");
    if (!isValidAadhaarFormat(normalized)) {
      continue;
    }

    matches.push({
      type: "AADHAAR",
      value: raw,
      normalizedValue: normalized,
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
