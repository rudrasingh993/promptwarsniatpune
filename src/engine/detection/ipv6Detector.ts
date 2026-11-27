import type { CandidateMatch } from "../types/entities";
import { isValidIPv6, normalizeIPv6 } from "../validation/ipValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects full and compressed IPv6 addresses validated via ipaddr.js.
 */
export function detectIPv6(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "IPV6",
    regex: /(?:[0-9A-Fa-f]{0,4}:){2,7}[0-9A-Fa-f]{0,4}(?:\.\d{1,3}){0,3}(?:%[A-Za-z0-9._-]+)?/g,
    transformRaw: (raw) => (raw.endsWith(".") && !/\.\d{1,3}$/.test(raw) ? raw.slice(0, -1) : raw),
    prevBoundary: /[A-Za-z0-9:]/,
    nextBoundary: /[A-Za-z0-9:]/,
    normalize: (raw) => normalizeIPv6(raw),
    validate: (raw) => (raw.match(/:/g) ?? []).length >= 2 && isValidIPv6(raw),
  });
}
