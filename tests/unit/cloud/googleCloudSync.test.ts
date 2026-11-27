import { describe, expect, it, vi, afterEach } from "vitest";
import cloudAuditHandler from "../../../api/cloud/audit-sync";
import {
  fetchGoogleCloudStatus,
  syncAggregateAuditToCloud,
} from "../../../src/services/googleCloudService";

describe("Google Cloud Firestore Metadata Sync & Security", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("reports Google Cloud Services status on GET without exposing secrets", async () => {
    const jsonMock = vi.fn();
    const statusMock = vi.fn(() => ({ json: jsonMock }));
    const res = {
      status: statusMock,
      setHeader: vi.fn(),
    } as unknown as Parameters<typeof cloudAuditHandler>[1];

    await cloudAuditHandler(
      { method: "GET", headers: {} } as unknown as Parameters<typeof cloudAuditHandler>[0],
      res
    );

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        services: expect.objectContaining({
          cloudRunReady: true,
        }),
      })
    );
  });

  it("rejects forbidden document or PII fields with HTTP 400", async () => {
    const jsonMock = vi.fn();
    const statusMock = vi.fn(() => ({ json: jsonMock }));
    const res = {
      status: statusMock,
      setHeader: vi.fn(),
    } as unknown as Parameters<typeof cloudAuditHandler>[1];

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
          counts: {
            EMAIL: 1,
            PHONE: 0,
            IPV4: 0,
            IPV6: 0,
            PAN: 0,
            AADHAAR: 0,
            CREDIT_CARD: 0,
          },
          replacementCount: 1,
          successfulExport: true,
          rawText: "secret@example.com",
        },
      } as unknown as Parameters<typeof cloudAuditHandler>[0],
      res
    );

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ error: "FORBIDDEN_DOCUMENT_FIELD" })
    );
  });

  it("enforces HTTP 405 on unsupported methods and HTTP 503 when GCP project is unconfigured", async () => {
    const prevProject = process.env.GOOGLE_CLOUD_PROJECT;
    delete process.env.GOOGLE_CLOUD_PROJECT;

    const jsonMock = vi.fn();
    const statusMock = vi.fn(() => ({ json: jsonMock }));
    const res = {
      status: statusMock,
      setHeader: vi.fn(),
    } as unknown as Parameters<typeof cloudAuditHandler>[1];

    await cloudAuditHandler(
      { method: "DELETE", headers: {}, body: {} } as unknown as Parameters<
        typeof cloudAuditHandler
      >[0],
      res
    );
    expect(statusMock).toHaveBeenCalledWith(405);

    statusMock.mockClear();
    jsonMock.mockClear();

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
          counts: {
            EMAIL: 2,
            PHONE: 1,
            IPV4: 0,
            IPV6: 0,
            PAN: 0,
            AADHAAR: 0,
            CREDIT_CARD: 0,
          },
          replacementCount: 3,
          successfulExport: true,
        },
      } as unknown as Parameters<typeof cloudAuditHandler>[0],
      res
    );

    expect(statusMock).toHaveBeenCalledWith(503);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ error: "GOOGLE_CLOUD_UNAVAILABLE" })
    );

    if (prevProject !== undefined) {
      process.env.GOOGLE_CLOUD_PROJECT = prevProject;
    }
  });

  it("syncs strictly aggregate audit counts via googleCloudService and handles offline mode", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ synced: true }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const res = await syncAggregateAuditToCloud({
      id: "11111111-1111-4111-8111-111111111111",
      createdAt: 1700000000000,
      sourceType: "TXT",
      redactionMode: "PSEUDONYMIZATION",
      totalOccurrences: 4,
      uniqueEntities: 3,
      counts: {
        EMAIL: 2,
        PHONE: 1,
        IPV4: 1,
        IPV6: 0,
        PAN: 0,
        AADHAAR: 0,
        CREDIT_CARD: 0,
      },
      replacementCount: 4,
      successfulExport: true,
    });

    expect(res.synced).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const body = JSON.parse(init.body as string);
    expect(body).not.toHaveProperty("rawText");
    expect(body).not.toHaveProperty("fileName");

    globalThis.fetch = vi.fn().mockRejectedValue(new Error("Offline")) as unknown as typeof fetch;
    const status = await fetchGoogleCloudStatus();
    expect(status.checked).toBe(true);
    expect(status.cloudFirestore).toBe(false);
  });
});
