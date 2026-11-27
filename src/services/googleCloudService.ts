import { z } from "zod";
import type { AuditRecord } from "../schemas/settings.schema";

export interface GoogleCloudStatus {
  checked: boolean;
  geminiGenAI: boolean;
  cloudFirestore: boolean;
  cloudRunReady: boolean;
  region: string | null;
}

const CloudAuditPayloadSchema = z
  .object({
    auditId: z.string().uuid(),
    createdAt: z.number().int().positive(),
    sourceType: z.enum(["TEXT", "TXT", "CSV"]),
    redactionMode: z.enum(["FULL", "PARTIAL", "PSEUDONYMIZATION"]),
    totalOccurrences: z.number().int().nonnegative(),
    uniqueEntities: z.number().int().nonnegative(),
    counts: z
      .object({
        EMAIL: z.number().int().nonnegative(),
        PHONE: z.number().int().nonnegative(),
        IPV4: z.number().int().nonnegative(),
        IPV6: z.number().int().nonnegative(),
        PAN: z.number().int().nonnegative(),
        AADHAAR: z.number().int().nonnegative(),
        CREDIT_CARD: z.number().int().nonnegative(),
        GSTIN: z.number().int().nonnegative().default(0),
        PASSPORT: z.number().int().nonnegative().default(0),
        IFSC: z.number().int().nonnegative().default(0),
        UPI_ID: z.number().int().nonnegative().default(0),
        MAC_ADDRESS: z.number().int().nonnegative().default(0),
        IMEI: z.number().int().nonnegative().default(0),
        API_KEY: z.number().int().nonnegative().default(0),
      })
      .strict(),
    replacementCount: z.number().int().nonnegative(),
    successfulExport: z.boolean(),
  })
  .strict();

export async function fetchGoogleCloudStatus(): Promise<GoogleCloudStatus> {
  try {
    const response = await fetch("/api/cloud/audit-sync", { method: "GET" });
    if (!response.ok) {
      return {
        checked: true,
        geminiGenAI: false,
        cloudFirestore: false,
        cloudRunReady: false,
        region: null,
      };
    }
    const data = await response.json();
    return {
      checked: true,
      geminiGenAI: Boolean(data?.services?.geminiGenAI),
      cloudFirestore: Boolean(data?.services?.cloudFirestore),
      cloudRunReady: Boolean(data?.services?.cloudRunReady),
      region: typeof data?.region === "string" ? data.region : null,
    };
  } catch {
    return {
      checked: true,
      geminiGenAI: false,
      cloudFirestore: false,
      cloudRunReady: false,
      region: null,
    };
  }
}

export async function syncAggregateAuditToCloud(
  record: AuditRecord
): Promise<{ synced: boolean; reason?: string }> {
  const payload = CloudAuditPayloadSchema.parse({
    auditId: record.id,
    createdAt: record.createdAt,
    sourceType: record.sourceType,
    redactionMode: record.redactionMode,
    totalOccurrences: record.totalOccurrences,
    uniqueEntities: record.uniqueEntities,
    counts: {
      EMAIL: record.counts.EMAIL ?? 0,
      PHONE: record.counts.PHONE ?? 0,
      IPV4: record.counts.IPV4 ?? 0,
      IPV6: record.counts.IPV6 ?? 0,
      PAN: record.counts.PAN ?? 0,
      AADHAAR: record.counts.AADHAAR ?? 0,
      CREDIT_CARD: record.counts.CREDIT_CARD ?? 0,
      GSTIN: record.counts.GSTIN ?? 0,
      PASSPORT: record.counts.PASSPORT ?? 0,
      IFSC: record.counts.IFSC ?? 0,
      UPI_ID: record.counts.UPI_ID ?? 0,
      MAC_ADDRESS: record.counts.MAC_ADDRESS ?? 0,
      IMEI: record.counts.IMEI ?? 0,
      API_KEY: record.counts.API_KEY ?? 0,
    },
    replacementCount: record.replacementCount,
    successfulExport: record.successfulExport,
  });

  try {
    const response = await fetch("/api/cloud/audit-sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      return { synced: false, reason: `HTTP_${response.status}` };
    }

    const result = await response.json();
    return { synced: Boolean(result.synced) };
  } catch {
    return { synced: false, reason: "OFFLINE_OR_UNCONFIGURED" };
  }
}
