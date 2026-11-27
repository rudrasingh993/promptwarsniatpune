import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const generateContentMock = vi.fn();

vi.mock("@google/genai", () => ({
  GoogleGenAI: class MockGoogleGenAI {
    models = {
      generateContent: generateContentMock,
    };
  },
}));

import explainRuleHandler from "../../../api/ai/explain-rule";
import cloudAuditHandler from "../../../api/cloud/audit-sync";
import {
  fetchGoogleCloudStatus,
  syncAggregateAuditToCloud,
} from "../../../src/services/googleCloudService";
import {
  clearAllLocalApplicationData,
  loadRedactionSettingsSync,
  saveRedactionSettingsSync,
} from "../../../src/services/localStorageService";
import {
  clearAllAuditHistory,
  fetchAuditHistory,
  removeAuditRecord,
} from "../../../src/services/auditService";
import {
  addPromptLogEntry,
  clearAllPromptLogs,
  fetchPromptLogs,
} from "../../../src/services/promptLogService";
import {
  checkGeminiAvailability,
  fetchRuleExplanation,
  resetGeminiAvailabilityCache,
} from "../../../src/services/geminiService";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";

function createMockRes<T>() {
  const jsonMock = vi.fn();
  const statusMock = vi.fn(() => ({ json: jsonMock }));
  const setHeaderMock = vi.fn();
  return {
    res: { status: statusMock, setHeader: setHeaderMock } as unknown as T,
    statusMock,
    jsonMock,
  };
}

describe("Google Cloud Services, Gemini Fallback & Local Storage", () => {
  const originalFetch = globalThis.fetch;
  const prevApiKey = process.env.GEMINI_API_KEY;
  const prevModel = process.env.GEMINI_MODEL;

  beforeEach(() => {
    vi.clearAllMocks();
    resetGeminiAvailabilityCache();
    localStorage.clear();
    process.env.GEMINI_API_KEY = "test-server-only-key";
    process.env.GEMINI_MODEL = "gemini-flash-latest";
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (prevApiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevApiKey;
    if (prevModel === undefined) delete process.env.GEMINI_MODEL;
    else process.env.GEMINI_MODEL = prevModel;
  });

  it("falls back to gemini-2.5-flash on 503 and validates response schema", async () => {
    generateContentMock
      .mockRejectedValueOnce(Object.assign(new Error("Upstream busy"), { status: 503 }))
      .mockResolvedValueOnce({
        text: JSON.stringify({
          title: "GSTIN Mod-36 Validation",
          explanation: "Checks the 15-character GSTIN format and Mod-36 checksum.",
          detectionMethod: "Regex and weighted Mod-36 remainder check.",
          privacyRecommendation: "Use Partial or Full masking before external sharing.",
          limitations: "Structural checksum does not verify active GST registration.",
        }),
      });

    const { res, statusMock, jsonMock } = createMockRes<Parameters<typeof explainRuleHandler>[1]>();
    await explainRuleHandler(
      {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.101" },
        body: {
          task: "explain_rule",
          entityType: "GSTIN",
          redactionMode: "PARTIAL",
          locale: "en",
        },
      } as unknown as Parameters<typeof explainRuleHandler>[0],
      res
    );

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ success: true, model: "gemini-2.5-flash" })
    );
  });

  it("enforces metadata-only schema and method guards on Google Cloud Firestore sync", async () => {
    const prevProject = process.env.GOOGLE_CLOUD_PROJECT;
    delete process.env.GOOGLE_CLOUD_PROJECT;

    const getRes = createMockRes<Parameters<typeof cloudAuditHandler>[1]>();
    await cloudAuditHandler(
      { method: "GET", headers: {} } as unknown as Parameters<typeof cloudAuditHandler>[0],
      getRes.res
    );
    expect(getRes.statusMock).toHaveBeenCalledWith(200);

    const badRes = createMockRes<Parameters<typeof cloudAuditHandler>[1]>();
    await cloudAuditHandler(
      {
        method: "POST",
        headers: {},
        body: {
          auditId: "11111111-1111-4111-8111-111111111111",
          createdAt: Date.now(),
          sourceType: "TXT",
          redactionMode: "FULL",
          totalOccurrences: 1,
          uniqueEntities: 1,
          counts: { EMAIL: 1, PHONE: 0, IPV4: 0, IPV6: 0, PAN: 0, AADHAAR: 0, CREDIT_CARD: 0 },
          replacementCount: 1,
          successfulExport: true,
          rawText: "secret@example.com",
        },
      } as unknown as Parameters<typeof cloudAuditHandler>[0],
      badRes.res
    );
    expect(badRes.statusMock).toHaveBeenCalledWith(400);
    expect(badRes.jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ error: "FORBIDDEN_DOCUMENT_FIELD" })
    );

    const unconfiguredRes = createMockRes<Parameters<typeof cloudAuditHandler>[1]>();
    await cloudAuditHandler(
      {
        method: "POST",
        headers: {},
        body: {
          auditId: "11111111-1111-4111-8111-111111111111",
          createdAt: Date.now(),
          sourceType: "CSV",
          redactionMode: "PARTIAL",
          totalOccurrences: 3,
          uniqueEntities: 2,
          counts: { EMAIL: 2, PHONE: 1, IPV4: 0, IPV6: 0, PAN: 0, AADHAAR: 0, CREDIT_CARD: 0 },
          replacementCount: 3,
          successfulExport: true,
        },
      } as unknown as Parameters<typeof cloudAuditHandler>[0],
      unconfiguredRes.res
    );
    expect(unconfiguredRes.statusMock).toHaveBeenCalledWith(503);

    if (prevProject !== undefined) process.env.GOOGLE_CLOUD_PROJECT = prevProject;
  });

  it("caches unconfigured Gemini status and persists local settings cleanly", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ configured: false, model: null }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const avail = await checkGeminiAvailability();
    expect(avail.available).toBe(false);

    const outcome = await fetchRuleExplanation(
      { task: "explain_rule", entityType: "AADHAAR", redactionMode: "FULL", locale: "hi" },
      false
    );
    expect(outcome.source).toBe("LOCAL_FALLBACK");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    saveRedactionSettingsSync({ ...DEFAULT_REDACTION_SETTINGS, mode: "PARTIAL" });
    expect(loadRedactionSettingsSync().mode).toBe("PARTIAL");
    await clearAllLocalApplicationData();
    expect(loadRedactionSettingsSync()).toEqual(DEFAULT_REDACTION_SETTINGS);

    await expect(fetchAuditHistory()).resolves.toEqual([]);
    await expect(removeAuditRecord("missing")).resolves.toBeUndefined();
    await expect(clearAllAuditHistory()).resolves.toBeUndefined();
    await addPromptLogEntry({
      source: "LOCAL_DETECTION",
      templateId: "local-pii-engine",
      templateVersion: "1.0.0",
      task: "local_detection_scan",
      model: "deterministic-client-engine",
      status: "SUCCESS",
      durationMs: 10,
      responseSummary: "OK",
    });
    await expect(fetchPromptLogs()).resolves.toEqual([]);
    await expect(clearAllPromptLogs()).resolves.toBeUndefined();

    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ synced: true }),
    }) as unknown as typeof fetch;
    const syncRes = await syncAggregateAuditToCloud({
      id: "11111111-1111-4111-8111-111111111111",
      createdAt: 1700000000000,
      sourceType: "TXT",
      redactionMode: "FULL",
      totalOccurrences: 1,
      uniqueEntities: 1,
      counts: { EMAIL: 1, PHONE: 0, IPV4: 0, IPV6: 0, PAN: 0, AADHAAR: 0, CREDIT_CARD: 0 },
      replacementCount: 1,
      successfulExport: true,
    });
    expect(syncRes.synced).toBe(true);

    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Offline")) as unknown as typeof fetch;
    const status = await fetchGoogleCloudStatus();
    expect(status.cloudFirestore).toBe(false);
  });
});
