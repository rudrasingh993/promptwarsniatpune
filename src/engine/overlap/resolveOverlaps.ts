import type { CandidateMatch, DetectedEntity, EntityType } from "../types/entities";
import { ENTITY_PRIORITY } from "../../utils/constants";

const PRIORITY_RANK: Record<EntityType, number> = ENTITY_PRIORITY.reduce(
  (acc, type, idx) => {
    acc[type] = idx;
    return acc;
  },
  {} as Record<EntityType, number>
);

export function resolveOverlaps(candidates: CandidateMatch[]): DetectedEntity[] {
  if (candidates.length === 0) {
    return [];
  }

  // Sort by highest priority first (lowest rank), then earliest start, then longest match
  const prioritized = [...candidates].sort((a, b) => {
    const rankDiff = PRIORITY_RANK[a.type] - PRIORITY_RANK[b.type];
    if (rankDiff !== 0) return rankDiff;
    if (a.start !== b.start) return a.start - b.start;
    return b.end - b.start - (a.end - a.start);
  });

  const accepted: CandidateMatch[] = [];

  for (const candidate of prioritized) {
    if (candidate.end <= candidate.start) {
      continue;
    }

    const overlaps = accepted.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start
    );

    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  // Sort accepted non-overlapping entities by original document start offset ascending
  accepted.sort((a, b) => a.start - b.start);

  const occurrenceCounters: Record<EntityType, number> = {
    EMAIL: 0,
    PHONE: 0,
    IPV4: 0,
    IPV6: 0,
    PAN: 0,
    AADHAAR: 0,
    CREDIT_CARD: 0,
    GSTIN: 0,
    PASSPORT: 0,
    IFSC: 0,
    UPI_ID: 0,
    MAC_ADDRESS: 0,
    IMEI: 0,
    API_KEY: 0,
  };

  return accepted.map((match) => {
    occurrenceCounters[match.type] += 1;
    const occ = occurrenceCounters[match.type];
    return {
      id: `${match.type.toLowerCase()}_${occ}_${match.start}_${match.end}`,
      type: match.type,
      value: match.value,
      normalizedValue: match.normalizedValue,
      start: match.start,
      end: match.end,
      occurrence: occ,
      confidence: match.confidence,
      validationStatus: match.validationStatus,
    };
  });
}
