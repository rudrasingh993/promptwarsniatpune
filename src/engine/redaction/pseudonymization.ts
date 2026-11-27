import type { DetectedEntity, EntityType, PseudonymMap } from "../types/entities";

export function createEmptyPseudonymMap(): PseudonymMap {
  return {
    EMAIL: new Map<string, string>(),
    PHONE: new Map<string, string>(),
    IPV4: new Map<string, string>(),
    IPV6: new Map<string, string>(),
    PAN: new Map<string, string>(),
    AADHAAR: new Map<string, string>(),
    CREDIT_CARD: new Map<string, string>(),
    GSTIN: new Map<string, string>(),
    PASSPORT: new Map<string, string>(),
    IFSC: new Map<string, string>(),
    UPI_ID: new Map<string, string>(),
    MAC_ADDRESS: new Map<string, string>(),
    IMEI: new Map<string, string>(),
    API_KEY: new Map<string, string>(),
  };
}

export function clonePseudonymMap(source: PseudonymMap): PseudonymMap {
  return {
    EMAIL: new Map(source.EMAIL),
    PHONE: new Map(source.PHONE),
    IPV4: new Map(source.IPV4),
    IPV6: new Map(source.IPV6),
    PAN: new Map(source.PAN),
    AADHAAR: new Map(source.AADHAAR),
    CREDIT_CARD: new Map(source.CREDIT_CARD),
    GSTIN: new Map(source.GSTIN),
    PASSPORT: new Map(source.PASSPORT),
    IFSC: new Map(source.IFSC),
    UPI_ID: new Map(source.UPI_ID),
    MAC_ADDRESS: new Map(source.MAC_ADDRESS),
    IMEI: new Map(source.IMEI),
    API_KEY: new Map(source.API_KEY),
  };
}

function formatToken(type: EntityType, index: number): string {
  return `${type}_${String(index).padStart(3, "0")}`;
}

export function getOrCreatePseudonym(
  entity: DetectedEntity,
  pseudonymMap: PseudonymMap
): string {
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
