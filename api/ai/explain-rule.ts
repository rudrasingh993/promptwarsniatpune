import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { createGeminiClient, getConfiguredGeminiModel, isGeminiConfigured } from "./_geminiClient.js";

const EntityTypeSchema = z.enum([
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

const RedactionModeSchema = z.enum(["FULL", "PARTIAL", "PSEUDONYMIZATION"]);

const GeminiRequestSchema = z
  .object({
    task: z.literal("explain_rule"),
    entityType: EntityTypeSchema,
    redactionMode: RedactionModeSchema,
    locale: z.enum(["en", "hi"]),
  })
  .strict();

const GeminiResponseSchema = z
  .object({
    title: z.string().min(1).max(120),
    explanation: z.string().min(1).max(2000),
    detectionMethod: z.string().min(1).max(1000),
    privacyRecommendation: z.string().min(1).max(1000),
    limitations: z.string().min(1).max(1000),
  })
  .strict();

const SYSTEM_INSTRUCTION = `You are PrivacyShield's cybersecurity education assistant. Your role is to explain generic privacy, PII detection, redaction, and validation concepts. You are not responsible for processing documents.
PRIVACY RULES:
1. You must never request original user documents.
2. You must never process personal information.
3. You must never request uploaded file contents.
4. You must never request detected PII values.
5. You must never reconstruct a redacted identifier.
6. You must never attempt to reverse pseudonymization.
7. You must never claim that format detection confirms identity.
8. You must explain the difference between detection and verification.
9. You must provide technically accurate explanations.
10. You must not claim that PrivacyShield guarantees legal compliance.
You only receive approved metadata such as:
- Entity category.
- Redaction mode.
- Language preference.
- Generic rule identifier.
Explain technical concepts in clear, accessible language. For credit card explanations, accurately describe Luhn validation. For Aadhaar and PAN explanations, clarify that the application checks formats rather than officially verifying government records. Return only the requested structured JSON response. Do not invent verification results. If the input contains document contents or apparent personal data, reject the task and ask for a generic category-based question instead.`;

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
];

// Lightweight per-instance sliding window rate limit (20 requests / 60s per IP)
const rateLimitWindowMs = 60_000;
const rateLimitMaxRequests = 20;
const requestTimestampsByIp = new Map<string, number[]>();

async function checkRateLimit(clientKey: string): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const key = `privacyshield:rl:${clientKey}`;
      const res = await fetch(`${upstashUrl}/incr/${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${upstashToken}` },
      });
      if (res.ok) {
        const data = (await res.json()) as { result?: number };
        const count = Number(data.result ?? 1);
        if (count === 1) {
          await fetch(`${upstashUrl}/expire/${encodeURIComponent(key)}/60`, {
            method: "POST",
            headers: { Authorization: `Bearer ${upstashToken}` },
          });
        }
        return count <= rateLimitMaxRequests;
      }
    } catch {
      // Fall back to local sliding window if Redis is unreachable
    }
  }

  const now = Date.now();
  const history = (requestTimestampsByIp.get(clientKey) ?? []).filter(
    (ts) => now - ts < rateLimitWindowMs
  );
  if (history.length >= rateLimitMaxRequests) {
    requestTimestampsByIp.set(clientKey, history);
    return false;
  }
  history.push(now);
  requestTimestampsByIp.set(clientKey, history);
  return true;
}

function buildTrustedPrompt(params: z.infer<typeof GeminiRequestSchema>): string {
  const languageLabel = params.locale === "hi" ? "Hindi (hi)" : "English (en)";
  return `Generate a concise, technically accurate cybersecurity educational explanation in ${languageLabel} for:
- Entity Category: ${params.entityType}
- Redaction Mode: ${params.redactionMode}
- Template ID: explain-rule-v1

Return strictly valid JSON with keys:
- title (string, <= 120 chars)
- explanation (string)
- detectionMethod (string)
- privacyRecommendation (string)
- limitations (string)`;
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method === "GET") {
    const configured = isGeminiConfigured();
    res.status(200).json({
      configured,
      model: configured ? getConfiguredGeminiModel() : null,
    });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ success: false, error: "METHOD_NOT_ALLOWED" });
    return;
  }

  const forwarded = req.headers["x-forwarded-for"];
  const clientIp =
    (Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0])?.trim() || "unknown";

  const allowed = await checkRateLimit(clientIp);
  if (!allowed) {
    res.status(429).json({ success: false, error: "RATE_LIMIT_EXCEEDED" });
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

  const parsedRequest = GeminiRequestSchema.safeParse(req.body);
  if (!parsedRequest.success) {
    res.status(400).json({
      success: false,
      error: "VALIDATION_ERROR",
    });
    return;
  }

  if (!isGeminiConfigured()) {
    res.status(503).json({
      success: false,
      error: "GEMINI_UNAVAILABLE",
    });
    return;
  }

  const model = getConfiguredGeminiModel();
  const promptContent = buildTrustedPrompt(parsedRequest.data);

  async function callGemini(targetModel: string) {
    const genAI = createGeminiClient();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 9500);

    return Promise.race([
      genAI.models.generateContent({
        model: targetModel,
        contents: promptContent,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
      new Promise<never>((_, reject) => {
        controller.signal.addEventListener("abort", () => reject(new Error("TIMEOUT")));
      }),
    ]).finally(() => clearTimeout(timeout));
  }

  try {
    const candidateModels = Array.from(
      new Set([model, "gemini-2.5-flash", "gemini-2.5-flash-lite"])
    );
    let activeModel = model;
    let response: Awaited<ReturnType<typeof callGemini>> | undefined;
    let lastError: unknown;

    for (const candidate of candidateModels) {
      try {
        activeModel = candidate;
        response = await callGemini(candidate);
        break;
      } catch (err) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        if (status !== 404 && status !== 503 && status !== 429) {
          throw err;
        }
      }
    }

    if (!response) {
      throw lastError ?? new Error("ALL_MODELS_UNAVAILABLE");
    }

    const rawText = response.text;
    if (!rawText) {
      res.status(503).json({ success: false, error: "EMPTY_MODEL_RESPONSE" });
      return;
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      res.status(503).json({ success: false, error: "MALFORMED_MODEL_RESPONSE" });
      return;
    }

    const validatedResponse = GeminiResponseSchema.safeParse(parsedJson);
    if (!validatedResponse.success) {
      res.status(503).json({ success: false, error: "INVALID_MODEL_SCHEMA" });
      return;
    }

    res.status(200).json({
      success: true,
      templateId: "explain-rule-v1",
      model: activeModel,
      explanation: validatedResponse.data.explanation,
      data: validatedResponse.data,
    });
  } catch (err) {
    const status = (err as { status?: number })?.status ?? "unknown";
    const name = err instanceof Error ? err.name : "Error";
    console.error(`[explain-rule] Gemini call failed (status=${status}, name=${name})`);
    // Do not expose internal provider errors or API key status details
    res.status(503).json({
      success: false,
      error: "GEMINI_SERVICE_ERROR",
    });
  }
}
