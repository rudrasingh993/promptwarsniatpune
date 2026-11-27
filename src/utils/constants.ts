import type { EntityType, RedactionMode } from "../engine/types/entities";
import type { RedactionSettings } from "../schemas/redaction.schema";

export const APP_NAME = "PrivacyShield";
export const APP_TAGLINE = "Your Data. Your Privacy. Your Control.";

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_UPLOAD_SIZE_LABEL = "10 MB";

export const SUPPORTED_FILE_EXTENSIONS = [".txt", ".csv"] as const;
export const SUPPORTED_MIME_TYPES = [
  "text/plain",
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "",
] as const;

export const ENTITY_PRIORITY: readonly EntityType[] = [
  "API_KEY",
  "IMEI",
  "CREDIT_CARD",
  "AADHAAR",
  "GSTIN",
  "PAN",
  "PASSPORT",
  "IFSC",
  "UPI_ID",
  "EMAIL",
  "IPV6",
  "IPV4",
  "MAC_ADDRESS",
  "PHONE",
] as const;

export const ALL_ENTITY_TYPES: readonly EntityType[] = [
  "EMAIL",
  "PHONE",
  "IPV4",
  "IPV6",
  "PAN",
  "AADHAAR",
  "CREDIT_CARD",
  "GSTIN",
  "PASSPORT",
  "IFSC",
  "UPI_ID",
  "MAC_ADDRESS",
  "IMEI",
  "API_KEY",
] as const;

export interface EntityMetadata {
  type: EntityType;
  label: string;
  shortLabel: string;
  description: string;
  detectionMethod: string;
  validationLabel: string;
  colorClass: string;
  badgeClass: string;
  highlightClass: string;
  chartColor: string;
}

export const ENTITY_METADATA: Record<EntityType, EntityMetadata> = {
  EMAIL: {
    type: "EMAIL",
    label: "Email Address",
    shortLabel: "Email",
    description: "Conventional electronic mail addresses",
    detectionMethod: "RFC-aligned pattern & boundary check",
    validationLabel: "Email structure",
    colorClass: "text-blue-600 dark:text-blue-400",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    highlightClass:
      "bg-blue-100/85 text-blue-900 border-b-2 border-blue-500 dark:bg-blue-900/50 dark:text-blue-100 dark:border-blue-400",
    chartColor: "#2563EB",
  },
  PHONE: {
    type: "PHONE",
    label: "Indian Mobile",
    shortLabel: "Phone",
    description: "10-digit Indian mobile numbers (6–9 prefix, optional +91/91/0)",
    detectionMethod: "Pattern & numeric boundary guard",
    validationLabel: "Indian mobile format",
    colorClass: "text-purple-600 dark:text-purple-400",
    badgeClass:
      "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    highlightClass:
      "bg-purple-100/85 text-purple-900 border-b-2 border-purple-500 dark:bg-purple-900/50 dark:text-purple-100 dark:border-purple-400",
    chartColor: "#9333EA",
  },
  IPV4: {
    type: "IPV4",
    label: "IPv4 Address",
    shortLabel: "IPv4",
    description: "Dotted-quad IPv4 addresses with 0–255 octet validation",
    detectionMethod: "Pattern + ipaddr.js parser",
    validationLabel: "Octet validation",
    colorClass: "text-teal-600 dark:text-teal-400",
    badgeClass:
      "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
    highlightClass:
      "bg-teal-100/85 text-teal-900 border-b-2 border-teal-500 dark:bg-teal-900/50 dark:text-teal-100 dark:border-teal-400",
    chartColor: "#0D9488",
  },
  IPV6: {
    type: "IPV6",
    label: "IPv6 Address",
    shortLabel: "IPv6",
    description: "Full & compressed IPv6 addresses parsed via ipaddr.js",
    detectionMethod: "Candidate scan + ipaddr.js parser",
    validationLabel: "Address validation",
    colorClass: "text-cyan-600 dark:text-cyan-400",
    badgeClass:
      "bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800",
    highlightClass:
      "bg-cyan-100/85 text-cyan-900 border-b-2 border-cyan-500 dark:bg-cyan-900/50 dark:text-cyan-100 dark:border-cyan-400",
    chartColor: "#0891B2",
  },
  PAN: {
    type: "PAN",
    label: "PAN Number",
    shortLabel: "PAN",
    description: "10-character Indian Permanent Account Number format",
    detectionMethod: "Regex [A-Z]{5}[0-9]{4}[A-Z] & boundaries",
    validationLabel: "PAN format",
    colorClass: "text-orange-600 dark:text-orange-400",
    badgeClass:
      "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800",
    highlightClass:
      "bg-orange-100/85 text-orange-900 border-b-2 border-orange-500 dark:bg-orange-900/50 dark:text-orange-100 dark:border-orange-400",
    chartColor: "#EA580C",
  },
  AADHAAR: {
    type: "AADHAAR",
    label: "Aadhaar Number",
    shortLabel: "Aadhaar",
    description: "12-digit Aadhaar-format numeric identifiers",
    detectionMethod: "12-digit pattern + repeated-digit filter",
    validationLabel: "12-digit format",
    colorClass: "text-amber-600 dark:text-amber-400",
    badgeClass:
      "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    highlightClass:
      "bg-amber-100/85 text-amber-900 border-b-2 border-amber-500 dark:bg-amber-900/50 dark:text-amber-100 dark:border-amber-400",
    chartColor: "#D97706",
  },
  CREDIT_CARD: {
    type: "CREDIT_CARD",
    label: "Credit Card",
    shortLabel: "Card",
    description: "13–19 digit payment cards validated with Luhn check",
    detectionMethod: "Pattern + Luhn checksum validation",
    validationLabel: "Luhn algorithm",
    colorClass: "text-red-600 dark:text-red-400",
    badgeClass:
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
    highlightClass:
      "bg-red-100/85 text-red-900 border-b-2 border-red-500 dark:bg-red-900/50 dark:text-red-100 dark:border-red-400",
    chartColor: "#DC2626",
  },
  GSTIN: {
    type: "GSTIN",
    label: "Indian GSTIN",
    shortLabel: "GSTIN",
    description: "15-character GST Identification Number with Mod-36 checksum",
    detectionMethod: "Pattern + Mod-36 checksum validation",
    validationLabel: "Mod-36 checksum",
    colorClass: "text-emerald-700 dark:text-emerald-400",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    highlightClass:
      "bg-emerald-100/85 text-emerald-900 border-b-2 border-emerald-500 dark:bg-emerald-900/50 dark:text-emerald-100 dark:border-emerald-400",
    chartColor: "#059669",
  },
  PASSPORT: {
    type: "PASSPORT",
    label: "Indian Passport",
    shortLabel: "Passport",
    description: "8-character Indian Passport format (1 letter + 7 digits)",
    detectionMethod: "Format & boundary matching",
    validationLabel: "Passport format",
    colorClass: "text-indigo-600 dark:text-indigo-400",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    highlightClass:
      "bg-indigo-100/85 text-indigo-900 border-b-2 border-indigo-500 dark:bg-indigo-900/50 dark:text-indigo-100 dark:border-indigo-400",
    chartColor: "#4F46E5",
  },
  IFSC: {
    type: "IFSC",
    label: "Bank IFSC Code",
    shortLabel: "IFSC",
    description: "11-character Indian Financial System Code",
    detectionMethod: "Regex [A-Z]{4}0[A-Z0-9]{6}",
    validationLabel: "IFSC format",
    colorClass: "text-sky-700 dark:text-sky-400",
    badgeClass:
      "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    highlightClass:
      "bg-sky-100/85 text-sky-900 border-b-2 border-sky-500 dark:bg-sky-900/50 dark:text-sky-100 dark:border-sky-400",
    chartColor: "#0284C7",
  },
  UPI_ID: {
    type: "UPI_ID",
    label: "UPI Payment ID",
    shortLabel: "UPI",
    description: "Unified Payments Interface Virtual Payment Addresses",
    detectionMethod: "VPA handle matching",
    validationLabel: "UPI handle",
    colorClass: "text-fuchsia-700 dark:text-fuchsia-400",
    badgeClass:
      "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200 dark:bg-fuchsia-950/60 dark:text-fuchsia-300 dark:border-fuchsia-800",
    highlightClass:
      "bg-fuchsia-100/85 text-fuchsia-900 border-b-2 border-fuchsia-500 dark:bg-fuchsia-900/50 dark:text-fuchsia-100 dark:border-fuchsia-400",
    chartColor: "#C026D3",
  },
  MAC_ADDRESS: {
    type: "MAC_ADDRESS",
    label: "MAC Address",
    shortLabel: "MAC",
    description: "6-octet hardware network interface address",
    detectionMethod: "Hex-pair colon/hyphen pattern",
    validationLabel: "MAC-48 format",
    colorClass: "text-slate-700 dark:text-slate-300",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    highlightClass:
      "bg-slate-200/85 text-slate-900 border-b-2 border-slate-500 dark:bg-slate-700/70 dark:text-slate-100 dark:border-slate-400",
    chartColor: "#475569",
  },
  IMEI: {
    type: "IMEI",
    label: "Device IMEI",
    shortLabel: "IMEI",
    description: "Context-labeled 15-digit mobile IMEI with Luhn validation",
    detectionMethod: "Context pattern + Luhn check",
    validationLabel: "Luhn algorithm",
    colorClass: "text-lime-700 dark:text-lime-400",
    badgeClass:
      "bg-lime-50 text-lime-700 border-lime-200 dark:bg-lime-950/60 dark:text-lime-300 dark:border-lime-800",
    highlightClass:
      "bg-lime-100/85 text-lime-900 border-b-2 border-lime-500 dark:bg-lime-900/50 dark:text-lime-100 dark:border-lime-400",
    chartColor: "#65A30D",
  },
  API_KEY: {
    type: "API_KEY",
    label: "API Key / Token",
    shortLabel: "Secret",
    description: "Cloud API keys, GitHub PATs, and JWT bearer tokens",
    detectionMethod: "Prefix & JWT signature scan",
    validationLabel: "Token format",
    colorClass: "text-rose-700 dark:text-rose-400",
    badgeClass:
      "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    highlightClass:
      "bg-rose-100/85 text-rose-900 border-b-2 border-rose-500 dark:bg-rose-900/50 dark:text-rose-100 dark:border-rose-400",
    chartColor: "#E11D48",
  },
};

export const REDACTION_MODE_INFO: Record<
  RedactionMode,
  { label: string; shortLabel: string; description: string; example: string }
> = {
  FULL: {
    label: "Full Mask",
    shortLabel: "Full",
    description: "Replaces the entire detected value with a configurable redaction label.",
    example: "[REDACTED]",
  },
  PARTIAL: {
    label: "Partial Mask",
    shortLabel: "Partial",
    description: "Masks sensitive segments while keeping limited verification characters.",
    example: "r***@gmail.com / XXXX-XXXX-XXXX-1111",
  },
  PSEUDONYMIZATION: {
    label: "Consistent Pseudonymization",
    shortLabel: "Pseudonym",
    description: "Assigns stable category tokens so repeated entities remain linkable.",
    example: "EMAIL_001 / PHONE_001 / PAN_001",
  },
};

export const DEFAULT_REDACTION_SETTINGS: RedactionSettings = {
  mode: "FULL",
  replacementLabel: "[REDACTED]",
  visibleEmailCharacters: 1,
  visiblePhoneDigits: 4,
  visibleCardDigits: 4,
  visibleAadhaarDigits: 4,
  enabledCategories: {
    EMAIL: true,
    PHONE: true,
    IPV4: true,
    IPV6: true,
    PAN: true,
    AADHAAR: true,
    CREDIT_CARD: true,
    GSTIN: true,
    PASSPORT: true,
    IFSC: true,
    UPI_ID: true,
    MAC_ADDRESS: true,
    IMEI: true,
    API_KEY: true,
  },
  scanCsvHeaders: false,
  retainLocalHistory: true,
  syncAuditToGoogleCloud: false,
};

export const USER_ADVISORIES: readonly string[] = [
  "Pattern detection is not the same as official identity verification.",
  "False positives and false negatives are possible depending on document formatting.",
  "Always review sanitized documents manually before external sharing.",
  "Pseudonymization is not equivalent to irreversible cryptographic anonymization.",
  "PrivacyShield does not verify whether an account, Aadhaar, PAN, or card is active.",
  "Do not use this tool as your sole legal or regulatory compliance mechanism.",
] as const;

export const REGULATORY_REFERENCES = [
  {
    title: "Digital Personal Data Protection Act, 2023 (India Code)",
    url: "https://www.indiacode.nic.in/indiacode/handle/123456789/22037",
    description:
      "Official legislative text for India's Digital Personal Data Protection framework.",
  },
  {
    title: "Ministry of Electronics & Information Technology (MeitY)",
    url: "https://www.meity.gov.in/",
    description:
      "Official portal for national IT policy, data protection rules, and digital governance.",
  },
  {
    title: "CERT-In (Indian Computer Emergency Response Team)",
    url: "https://www.cert-in.org.in/",
    description: "National nodal agency for cybersecurity advisories and incident response.",
  },
  {
    title: "National Cyber Crime Reporting Portal",
    url: "https://www.cybercrime.gov.in/",
    description: "Official Government of India portal for reporting cybercrime incidents.",
  },
] as const;
