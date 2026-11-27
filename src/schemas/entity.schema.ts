import { z } from "zod";

export const EntityTypeSchema = z.enum([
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
]);

export const ConfidenceLevelSchema = z.enum(["HIGH", "MEDIUM"]);

export const ValidationStatusSchema = z.enum([
  "VALID_FORMAT",
  "INVALID",
  "NOT_APPLICABLE",
]);

export const DetectedEntitySchema = z
  .object({
    id: z.string().min(1),
    type: EntityTypeSchema,
    value: z.string().min(1),
    normalizedValue: z.string().min(1),
    start: z.number().int().nonnegative(),
    end: z.number().int().positive(),
    occurrence: z.number().int().positive(),
    confidence: ConfidenceLevelSchema,
    validationStatus: ValidationStatusSchema,
  })
  .strict();

export type EntityTypeZod = z.infer<typeof EntityTypeSchema>;
