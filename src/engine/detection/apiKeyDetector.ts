import type { CandidateMatch } from "../types/entities";
import { scanRegexWithBoundaries } from "./regexScanner";

const API_KEY_REGEX =
  /(?:AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|ghp_[0-9A-Za-z]{36}|github_pat_[0-9A-Za-z_]{22,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,})/g;

/**
 * Detects exposed cloud API keys, GitHub PATs, secret tokens, and JWTs.
 */
export function detectApiKeys(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "API_KEY",
    regex: API_KEY_REGEX,
    prevBoundary: /[A-Za-z0-9_]/,
    nextBoundary: /[A-Za-z0-9_]/,
  });
}
