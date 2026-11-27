import {
  GeminiRequestSchema,
  GeminiResponseSchema,
  type GeminiExplanation,
  type GeminiRequest,
} from "../schemas/gemini.schema";
import { getLocalFallbackExplanation } from "../data/ruleExplanations";
import { PROMPT_TEMPLATE_EXPLAIN_RULE } from "../data/promptTemplates";
import { addPromptLogEntry } from "./promptLogService";

export interface RuleExplanationOutcome {
  explanation: GeminiExplanation;
  source: "GEMINI" | "LOCAL_FALLBACK";
  model: string;
  durationMs: number;
  templateId: string;
}

export async function fetchRuleExplanation(
  request: GeminiRequest,
  retainLog: boolean = true
): Promise<RuleExplanationOutcome> {
  // Enforce strict metadata-only schema before any network request
  const validatedRequest = GeminiRequestSchema.parse(request);
  const startTime = performance.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch("/api/ai/explain-rule", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(validatedRequest),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    const durationMs = Math.round(performance.now() - startTime);

    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }

    const payload = await response.json();
    const parsedData = GeminiResponseSchema.parse(payload.data ?? payload);
    const modelName = typeof payload.model === "string" ? payload.model : "gemini-configured";

    if (retainLog) {
      await addPromptLogEntry({
        source: "GEMINI",
        templateId: PROMPT_TEMPLATE_EXPLAIN_RULE.templateId,
        templateVersion: PROMPT_TEMPLATE_EXPLAIN_RULE.templateVersion,
        task: validatedRequest.task,
        model: modelName,
        status: "SUCCESS",
        durationMs,
        responseSummary: `${validatedRequest.entityType} (${validatedRequest.redactionMode}, ${validatedRequest.locale}) rule explained via Gemini.`,
      });
    }

    return {
      explanation: parsedData,
      source: "GEMINI",
      model: modelName,
      durationMs,
      templateId: PROMPT_TEMPLATE_EXPLAIN_RULE.templateId,
    };
  } catch {
    const durationMs = Math.round(performance.now() - startTime);
    const fallback = getLocalFallbackExplanation(
      validatedRequest.entityType,
      validatedRequest.redactionMode,
      validatedRequest.locale
    );

    if (retainLog) {
      await addPromptLogEntry({
        source: "LOCAL_FALLBACK",
        templateId: PROMPT_TEMPLATE_EXPLAIN_RULE.templateId,
        templateVersion: PROMPT_TEMPLATE_EXPLAIN_RULE.templateVersion,
        task: validatedRequest.task,
        model: "local-bundled-library",
        status: "FALLBACK",
        durationMs,
        responseSummary: `Local fallback explanation served for ${validatedRequest.entityType} (${validatedRequest.redactionMode}, ${validatedRequest.locale}).`,
      });
    }

    return {
      explanation: fallback,
      source: "LOCAL_FALLBACK",
      model: "local-bundled-library",
      durationMs,
      templateId: PROMPT_TEMPLATE_EXPLAIN_RULE.templateId,
    };
  }
}

export async function checkGeminiAvailability(): Promise<{
  available: boolean;
  model: string | null;
}> {
  try {
    const response = await fetch("/api/ai/explain-rule", { method: "GET" });
    if (!response.ok) {
      return { available: false, model: null };
    }
    const data = await response.json();
    return {
      available: Boolean(data.configured),
      model: typeof data.model === "string" ? data.model : null,
    };
  } catch {
    return { available: false, model: null };
  }
}
