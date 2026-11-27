import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import {
  getFirestoreClient,
  getFirestoreCollectionName,
  getGoogleCloudRegion,
  isGoogleCloudFirestoreConfigured,
} from "./_gcpClient.js";

const EntityCountsSchema = z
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
  .strict();

const CloudAuditSyncRequestSchema = z
  .object({
    auditId: z.string().uuid(),
    createdAt: z.number().int().positive(),
    sourceType: z.enum(["TEXT", "TXT", "CSV"]),
    redactionMode: z.enum(["FULL", "PARTIAL", "PSEUDONYMIZATION"]),
    totalOccurrences: z.number().int().nonnegative(),
    uniqueEntities: z.number().int().nonnegative(),
    counts: EntityCountsSchema,
    replacementCount: z.number().int().nonnegative(),
    successfulExport: z.boolean(),
  })
  .strict();

const FORBIDDEN_FIELDS = [
  "document",
  "text",
  "content",
  "file",
  "filename",
  "detectedValues",
  "matches",
  "prompt",
  "rawText",
  "sanitizedText",
  "pseudonymMap",
];

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === "GET") {
    const firestoreConfigured = isGoogleCloudFirestoreConfigured();
    const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());

    res.status(200).json({
      configured: firestoreConfigured,
      region: getGoogleCloudRegion(),
      services: {
        geminiGenAI: geminiConfigured,
        cloudFirestore: firestoreConfigured,
        cloudRunReady: true,
      },
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ success: false, error: "METHOD_NOT_ALLOWED" });
    return;
  }

  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    res.status(400).json({ success: false, error: "INVALID_REQUEST_BODY" });
    return;
  }

  for (const forbiddenKey of FORBIDDEN_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(req.body, forbiddenKey)) {
      res.status(400).json({
        success: false,
        error: "FORBIDDEN_DOCUMENT_FIELD",
      });
      return;
    }
  }

  const parsed = CloudAuditSyncRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: "VALIDATION_ERROR",
    });
    return;
  }

  if (!isGoogleCloudFirestoreConfigured()) {
    res.status(503).json({
      success: false,
      error: "GOOGLE_CLOUD_UNAVAILABLE",
    });
    return;
  }

  try {
    const db = getFirestoreClient();
    const collection = getFirestoreCollectionName();
    const docRef = db.collection(collection).doc(parsed.data.auditId);

    await docRef.set({
      ...parsed.data,
      syncedAt: Date.now(),
      region: getGoogleCloudRegion(),
    });

    res.status(200).json({
      success: true,
      synced: true,
      auditId: parsed.data.auditId,
      service: "google-cloud-firestore",
    });
  } catch {
    res.status(503).json({
      success: false,
      error: "GOOGLE_CLOUD_SYNC_ERROR",
    });
  }
}
