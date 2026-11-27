import type { CandidateMatch } from "../types/entities";

// Detects common cloud/developer tokens: AWS AKIA, Google AIza, GitHub PATs, OpenAI-style sk-, and JWTs
const API_KEY_REGEX =
  /\b(?:AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{22,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})\b/g;

export function detectApiKeys(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  API_KEY_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = API_KEY_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    matches.push({
      type: "API_KEY",
      value: raw,
      normalizedValue: raw,
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
