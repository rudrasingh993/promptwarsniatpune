import type { EntityType } from "../engine/types/entities";
import { ALL_ENTITY_TYPES } from "./constants";

export function createEmptyCategoryCounts(): Record<EntityType, number> {
  return {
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
}

import type { EnabledCategories } from "../schemas/redaction.schema";

export function getEnabledCategoriesList(
  enabledMap: EnabledCategories
): EntityType[] {
  return ALL_ENTITY_TYPES.filter((cat) => enabledMap[cat]);
}

export function isBoundaryChar(char: string | undefined): boolean {
  if (!char) return true;
  return !/[A-Za-z0-9]/.test(char);
}

export function isDigitChar(char: string | undefined): boolean {
  if (!char) return false;
  return /[0-9]/.test(char);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}
