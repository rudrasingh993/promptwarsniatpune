import type { CandidateMatch, ConfidenceLevel, EntityType } from "../types/entities";

export interface RegexScanOptions {
  type: EntityType;
  regex: RegExp;
  prevBoundary?: RegExp;
  nextBoundary?: RegExp;
  transformRaw?: (raw: string) => string;
  normalize?: (raw: string) => string;
  validate?: (raw: string, normalized: string, text: string, start: number, end: number) => boolean;
  confidence?: (raw: string, normalized: string) => ConfidenceLevel;
}

const DEFAULT_ALNUM_BOUNDARY = /[A-Za-z0-9]/;

/**
 * Executes a deterministic regex scan with boundary validation, optional normalization,
 * and domain-specific validation without duplicating loop boilerplate across detectors.
 */
export function scanRegexWithBoundaries(text: string, options: RegexScanOptions): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  const regex = new RegExp(
    options.regex.source,
    options.regex.flags.includes("g") ? options.regex.flags : `${options.regex.flags}g`
  );
  const prevGuard = options.prevBoundary ?? DEFAULT_ALNUM_BOUNDARY;
  const nextGuard = options.nextBoundary ?? DEFAULT_ALNUM_BOUNDARY;

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const raw = options.transformRaw ? options.transformRaw(match[0]) : match[0];
    if (!raw) continue;

    const start = match.index;
    const end = start + raw.length;
    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    if ((prevChar && prevGuard.test(prevChar)) || (nextChar && nextGuard.test(nextChar))) {
      continue;
    }

    const normalizedValue = options.normalize ? options.normalize(raw) : raw;
    if (options.validate && !options.validate(raw, normalizedValue, text, start, end)) {
      continue;
    }

    matches.push({
      type: options.type,
      value: raw,
      normalizedValue,
      start,
      end,
      confidence: options.confidence ? options.confidence(raw, normalizedValue) : "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
