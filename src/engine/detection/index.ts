import type {
  CandidateMatch,
  DetectionResult,
  DetectionStats,
  EntityType,
} from "../types/entities";
import type { EnabledCategories } from "../../schemas/redaction.schema";
import { createEmptyCategoryCounts } from "../../utils/helpers";
import { resolveOverlaps } from "../overlap/resolveOverlaps";
import { detectEmails } from "./emailDetector";
import { detectIndianPhones } from "./phoneDetector";
import { detectIPv4 } from "./ipv4Detector";
import { detectIPv6 } from "./ipv6Detector";
import { detectPan } from "./panDetector";
import { detectAadhaar } from "./aadhaarDetector";
import { detectCreditCards } from "./creditCardDetector";
import { detectGstin } from "./gstinDetector";
import { detectPassports } from "./passportDetector";
import { detectIfsc } from "./ifscDetector";
import { detectUpiIds } from "./upiDetector";
import { detectMacAddresses } from "./macAddressDetector";
import { detectImeiNumbers } from "./imeiDetector";
import { detectApiKeys } from "./apiKeyDetector";

export function detectPII(
  text: string,
  enabledCategories: EnabledCategories
): DetectionResult {
  const startTime = performance.now();

  if (!text) {
    return {
      entities: [],
      stats: {
        totalOccurrences: 0,
        uniqueEntities: 0,
        countsByCategory: createEmptyCategoryCounts(),
        uniqueByCategory: createEmptyCategoryCounts(),
        rejectedCreditCardCandidates: 0,
      },
      durationMs: 0,
    };
  }

  const candidates: CandidateMatch[] = [];
  let rejectedCreditCardCandidates = 0;

  if (enabledCategories.API_KEY) {
    candidates.push(...detectApiKeys(text));
  }
  if (enabledCategories.IMEI) {
    candidates.push(...detectImeiNumbers(text));
  }
  if (enabledCategories.CREDIT_CARD) {
    const ccResult = detectCreditCards(text);
    candidates.push(...ccResult.matches);
    rejectedCreditCardCandidates = ccResult.rejectedCount;
  }
  if (enabledCategories.AADHAAR) {
    candidates.push(...detectAadhaar(text));
  }
  if (enabledCategories.GSTIN) {
    candidates.push(...detectGstin(text));
  }
  if (enabledCategories.PAN) {
    candidates.push(...detectPan(text));
  }
  if (enabledCategories.PASSPORT) {
    candidates.push(...detectPassports(text));
  }
  if (enabledCategories.IFSC) {
    candidates.push(...detectIfsc(text));
  }
  if (enabledCategories.UPI_ID) {
    candidates.push(...detectUpiIds(text));
  }
  if (enabledCategories.EMAIL) {
    candidates.push(...detectEmails(text));
  }
  if (enabledCategories.IPV6) {
    candidates.push(...detectIPv6(text));
  }
  if (enabledCategories.IPV4) {
    candidates.push(...detectIPv4(text));
  }
  if (enabledCategories.MAC_ADDRESS) {
    candidates.push(...detectMacAddresses(text));
  }
  if (enabledCategories.PHONE) {
    candidates.push(...detectIndianPhones(text));
  }

  const entities = resolveOverlaps(candidates);

  const countsByCategory = createEmptyCategoryCounts();
  const uniqueSets: Record<EntityType, Set<string>> = {
    EMAIL: new Set(),
    PHONE: new Set(),
    IPV4: new Set(),
    IPV6: new Set(),
    PAN: new Set(),
    AADHAAR: new Set(),
    CREDIT_CARD: new Set(),
    GSTIN: new Set(),
    PASSPORT: new Set(),
    IFSC: new Set(),
    UPI_ID: new Set(),
    MAC_ADDRESS: new Set(),
    IMEI: new Set(),
    API_KEY: new Set(),
  };

  for (const entity of entities) {
    countsByCategory[entity.type] += 1;
    uniqueSets[entity.type].add(entity.normalizedValue);
  }

  const uniqueByCategory = createEmptyCategoryCounts();
  let uniqueEntities = 0;
  (Object.keys(uniqueSets) as EntityType[]).forEach((cat) => {
    uniqueByCategory[cat] = uniqueSets[cat].size;
    uniqueEntities += uniqueSets[cat].size;
  });

  const stats: DetectionStats = {
    totalOccurrences: entities.length,
    uniqueEntities,
    countsByCategory,
    uniqueByCategory,
    rejectedCreditCardCandidates,
  };

  return {
    entities,
    stats,
    durationMs: Math.max(0, performance.now() - startTime),
  };
}

export {
  detectEmails,
  detectIndianPhones,
  detectIPv4,
  detectIPv6,
  detectPan,
  detectAadhaar,
  detectCreditCards,
  detectGstin,
  detectPassports,
  detectIfsc,
  detectUpiIds,
  detectMacAddresses,
  detectImeiNumbers,
  detectApiKeys,
};
