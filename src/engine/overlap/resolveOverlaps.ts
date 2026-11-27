import type { CandidateMatch, DetectedEntity, EntityType } from "../types/entities";
import { ENTITY_PRIORITY } from "../../utils/constants";
import { createEmptyCategoryCounts } from "../../utils/helpers";

const PRIORITY_RANK: Record<EntityType, number> = ENTITY_PRIORITY.reduce(
  (acc, type, idx) => {
    acc[type] = idx;
    return acc;
  },
  {} as Record<EntityType, number>
);

/**
 * Resolves overlapping candidate matches deterministically using category priority,
 * earliest start offset, and longest span length as tiebreakers.
 */
export function resolveOverlaps(candidates: CandidateMatch[]): DetectedEntity[] {
  if (candidates.length === 0) {
    return [];
  }

  const prioritized = [...candidates].sort((a, b) => {
    const rankDiff = PRIORITY_RANK[a.type] - PRIORITY_RANK[b.type];
    if (rankDiff !== 0) return rankDiff;
    if (a.start !== b.start) return a.start - b.start;
    return b.end - b.start - (a.end - a.start);
  });

  const accepted: CandidateMatch[] = [];
  for (const candidate of prioritized) {
    if (candidate.end <= candidate.start) continue;
    const overlaps = accepted.some(
      (existing) => candidate.start < existing.end && candidate.end > existing.start
    );
    if (!overlaps) {
      accepted.push(candidate);
    }
  }

  accepted.sort((a, b) => a.start - b.start);
  const occurrenceCounters = createEmptyCategoryCounts();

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
