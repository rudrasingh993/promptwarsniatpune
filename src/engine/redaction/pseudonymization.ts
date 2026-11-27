import type { DetectedEntity, EntityType, PseudonymMap } from "../types/entities";
import { createCategoryRecord } from "../../utils/helpers";

/**
 * Creates an isolated per-category pseudonym lookup map for a sanitization session.
 */
export function createEmptyPseudonymMap(): PseudonymMap {
  return createCategoryRecord(() => new Map<string, string>());
}

/**
 * Deep-clones an existing PseudonymMap so state updates remain immutable.
 */
export function clonePseudonymMap(source: PseudonymMap): PseudonymMap {
  return createCategoryRecord((type) => new Map(source[type]));
}

function formatToken(type: EntityType, index: number): string {
  return `${type}_${String(index).padStart(3, "0")}`;
}

/**
 * Returns an existing stable placeholder or assigns the next sequential token for a normalized entity.
 */
export function getOrCreatePseudonym(entity: DetectedEntity, pseudonymMap: PseudonymMap): string {
  const categoryMap = pseudonymMap[entity.type];
  const existing = categoryMap.get(entity.normalizedValue);
  if (existing) {
    return existing;
  }

  const nextIndex = categoryMap.size + 1;
  const token = formatToken(entity.type, nextIndex);
  categoryMap.set(entity.normalizedValue, token);
  return token;
}
