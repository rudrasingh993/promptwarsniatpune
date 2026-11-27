import type { EntityType } from "../engine/types/entities";
import type { EnabledCategories } from "../schemas/redaction.schema";
import { ALL_ENTITY_TYPES } from "./constants";

/**
 * Builds a complete Record keyed by every supported EntityType using a value factory.
 */
export function createCategoryRecord<V>(factory: (type: EntityType) => V): Record<EntityType, V> {
  return ALL_ENTITY_TYPES.reduce(
    (acc, type) => {
      acc[type] = factory(type);
      return acc;
    },
    {} as Record<EntityType, V>
  );
}

/**
 * Creates a zero-initialized count map across all supported PII categories.
 */
export function createEmptyCategoryCounts(): Record<EntityType, number> {
  return createCategoryRecord(() => 0);
}

/**
 * Returns the ordered list of enabled PII entity categories from user settings.
 */
export function getEnabledCategoriesList(enabledMap: EnabledCategories): EntityType[] {
  return ALL_ENTITY_TYPES.filter((cat) => enabledMap[cat]);
}

/**
 * Clamps a numeric value to the inclusive [min, max] interval.
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}
