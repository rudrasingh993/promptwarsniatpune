import type {
  CandidateMatch,
  DetectionResult,
  DetectionStats,
  EntityType,
} from "../types/entities";
import type { EnabledCategories } from "../../schemas/redaction.schema";
import { createCategoryRecord, createEmptyCategoryCounts } from "../../utils/helpers";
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

const DETECTOR_MAP: Record<
  Exclude<EntityType, "CREDIT_CARD">,
  (text: string) => CandidateMatch[]
> = {
  API_KEY: detectApiKeys,
  IMEI: detectImeiNumbers,
  AADHAAR: detectAadhaar,
  GSTIN: detectGstin,
  PAN: detectPan,
  PASSPORT: detectPassports,
  IFSC: detectIfsc,
  UPI_ID: detectUpiIds,
  EMAIL: detectEmails,
  IPV6: detectIPv6,
  IPV4: detectIPv4,
  MAC_ADDRESS: detectMacAddresses,
  PHONE: detectIndianPhones,
};

/**
 * Runs deterministic client-side PII detection across all enabled categories,
 * resolves overlapping spans by category priority, and computes aggregate stats.
 */
export function detectPII(text: string, enabledCategories: EnabledCategories): DetectionResult {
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

  if (enabledCategories.CREDIT_CARD) {
    const ccResult = detectCreditCards(text);
    candidates.push(...ccResult.matches);
    rejectedCreditCardCandidates = ccResult.rejectedCount;
  }

  for (const [category, detector] of Object.entries(DETECTOR_MAP) as Array<
    [Exclude<EntityType, "CREDIT_CARD">, (text: string) => CandidateMatch[]]
  >) {
    if (enabledCategories[category]) {
      candidates.push(...detector(text));
    }
  }

  const entities = resolveOverlaps(candidates);
  const countsByCategory = createEmptyCategoryCounts();
  const uniqueSets = createCategoryRecord(() => new Set<string>());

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
