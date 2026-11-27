import { z } from "zod";

export const RedactionModeSchema = z.enum(["FULL", "PARTIAL", "PSEUDONYMIZATION"]);

export const EnabledCategoriesSchema = z
  .object({
    EMAIL: z.boolean(),
    PHONE: z.boolean(),
    IPV4: z.boolean(),
    IPV6: z.boolean(),
    PAN: z.boolean(),
    AADHAAR: z.boolean(),
    CREDIT_CARD: z.boolean(),
    GSTIN: z.boolean().default(true),
    PASSPORT: z.boolean().default(true),
    IFSC: z.boolean().default(true),
    UPI_ID: z.boolean().default(true),
    MAC_ADDRESS: z.boolean().default(true),
    IMEI: z.boolean().default(true),
    API_KEY: z.boolean().default(true),
  })
  .strict();

export const RedactionSettingsSchema = z
  .object({
    mode: RedactionModeSchema,
    replacementLabel: z
      .string()
      .trim()
      .min(1, "Replacement label cannot be empty")
      .max(40, "Replacement label must be at most 40 characters")
      .refine((val) => !/[<>]/.test(val), "Replacement label cannot contain angle brackets"),
    visibleEmailCharacters: z.number().int().min(0).max(3),
    visiblePhoneDigits: z.number().int().min(0).max(4),
    visibleCardDigits: z.number().int().min(0).max(4),
    visibleAadhaarDigits: z.number().int().min(0).max(4),
    enabledCategories: EnabledCategoriesSchema,
    scanCsvHeaders: z.boolean(),
    retainLocalHistory: z.boolean(),
    syncAuditToGoogleCloud: z.boolean().default(false),
  })
  .strict();

export interface EnabledCategories {
  EMAIL: boolean;
  PHONE: boolean;
  IPV4: boolean;
  IPV6: boolean;
  PAN: boolean;
  AADHAAR: boolean;
  CREDIT_CARD: boolean;
  GSTIN: boolean;
  PASSPORT: boolean;
  IFSC: boolean;
  UPI_ID: boolean;
  MAC_ADDRESS: boolean;
  IMEI: boolean;
  API_KEY: boolean;
}

export interface RedactionSettings {
  mode: "FULL" | "PARTIAL" | "PSEUDONYMIZATION";
  replacementLabel: string;
  visibleEmailCharacters: number;
  visiblePhoneDigits: number;
  visibleCardDigits: number;
  visibleAadhaarDigits: number;
  enabledCategories: EnabledCategories;
  scanCsvHeaders: boolean;
  retainLocalHistory: boolean;
  syncAuditToGoogleCloud: boolean;
}
