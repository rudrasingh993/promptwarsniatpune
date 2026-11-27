import type { CandidateMatch } from "../types/entities";
import { isValidIPv4, normalizeIPv4 } from "../validation/ipValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects dotted-quad IPv4 addresses validated via ipaddr.js (0-255 octets).
 */
export function detectIPv4(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "IPV4",
    regex: /\b\d{1,3}(?:\.\d{1,3}){3}\b/g,
    prevBoundary: /[A-Za-z0-9.]/,
    nextBoundary: /[A-Za-z0-9.]/,
    normalize: (raw) => normalizeIPv4(raw),
    validate: (raw) => isValidIPv4(raw),
  });
}
