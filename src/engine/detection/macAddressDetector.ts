import type { CandidateMatch } from "../types/entities";
import { isValidMacAddress } from "../validation/formatValidation";
import { scanRegexWithBoundaries } from "./regexScanner";

/**
 * Detects 6-octet MAC-48 hardware addresses separated by colons or hyphens.
 */
export function detectMacAddresses(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "MAC_ADDRESS",
    regex: /(?:[0-9A-Fa-f]{2}[:-]){5}[0-9A-Fa-f]{2}/g,
    prevBoundary: /[A-Za-z0-9:-]/,
    nextBoundary: /[A-Za-z0-9:-]/,
    normalize: (raw) => raw.replace(/-/g, ":").toLowerCase(),
    validate: (raw) => isValidMacAddress(raw),
  });
}
