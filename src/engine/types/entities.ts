export type EntityType =
  | "EMAIL"
  | "PHONE"
  | "IPV4"
  | "IPV6"
  | "PAN"
  | "AADHAAR"
  | "CREDIT_CARD"
  | "GSTIN"
  | "PASSPORT"
  | "IFSC"
  | "UPI_ID"
  | "MAC_ADDRESS"
  | "IMEI"
  | "API_KEY";

export type RedactionMode = "FULL" | "PARTIAL" | "PSEUDONYMIZATION";

export type ConfidenceLevel = "HIGH" | "MEDIUM";

export type ValidationStatus = "VALID_FORMAT" | "INVALID" | "NOT_APPLICABLE";

export interface DetectedEntity {
  id: string;
  type: EntityType;
  value: string;
  normalizedValue: string;
  start: number;
  end: number;
  occurrence: number;
  confidence: ConfidenceLevel;
  validationStatus: ValidationStatus;
}

export interface CandidateMatch {
  type: EntityType;
  value: string;
  normalizedValue: string;
  start: number;
  end: number;
  confidence: ConfidenceLevel;
  validationStatus: ValidationStatus;
}

export interface PseudonymMap {
  EMAIL: Map<string, string>;
  PHONE: Map<string, string>;
  IPV4: Map<string, string>;
  IPV6: Map<string, string>;
  PAN: Map<string, string>;
  AADHAAR: Map<string, string>;
  CREDIT_CARD: Map<string, string>;
  GSTIN: Map<string, string>;
  PASSPORT: Map<string, string>;
  IFSC: Map<string, string>;
  UPI_ID: Map<string, string>;
  MAC_ADDRESS: Map<string, string>;
  IMEI: Map<string, string>;
  API_KEY: Map<string, string>;
}

export interface DetectionStats {
  totalOccurrences: number;
  uniqueEntities: number;
  countsByCategory: Record<EntityType, number>;
  uniqueByCategory: Record<EntityType, number>;
  rejectedCreditCardCandidates: number;
}

export interface DetectionResult {
  entities: DetectedEntity[];
  stats: DetectionStats;
  durationMs: number;
}

export interface ReplacementRecord {
  entityId: string;
  type: EntityType;
  originalStart: number;
  originalEnd: number;
  sanitizedStart: number;
  sanitizedEnd: number;
  replacement: string;
}

export interface RedactionResult {
  sanitizedText: string;
  replacementCount: number;
  replacements: ReplacementRecord[];
  pseudonymMap: PseudonymMap;
}
