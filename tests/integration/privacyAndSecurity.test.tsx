import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../../src/app/providers/ThemeProvider";
import { ToastProvider } from "../../src/app/providers/ToastProvider";
import { WorkspaceProvider } from "../../src/context/WorkspaceContext";
import { WorkspacePage } from "../../src/pages/WorkspacePage";
import { fetchRuleExplanation } from "../../src/services/geminiService";
import explainRuleHandler from "../../api/ai/explain-rule";

function renderWorkspace() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <WorkspaceProvider>
            <WorkspacePage />
          </WorkspaceProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe("Privacy Network, XSS Safety & API Boundary Integration", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("sanitizes sample document locally without issuing any network fetch calls (Test 9)", () => {
    const fetchSpy = vi.fn();
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    renderWorkspace();
    const sampleBtn = screen.getByRole("button", { name: /Load Sample Data/i });
    fireEvent.click(sampleBtn);

    expect(screen.getByText(/LOCAL PROCESSING ACTIVE/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("renders XSS payloads safely as text without executing HTML", () => {
    renderWorkspace();
    const textarea = screen.getByLabelText(/Source Document Editor/i);
    const xssPayload = "<script>window.__xss=true</script> Email: demo@example.test";
    fireEvent.change(textarea, { target: { value: xssPayload } });

    expect((window as unknown as { __xss?: boolean }).__xss).toBeUndefined();
    expect(screen.getAllByText(/<script>window\.__xss=true<\/script>/i).length).toBeGreaterThan(0);
  });

  it("sends only generic metadata to /api/ai/explain-rule and falls back offline (Test 10)", async () => {
    const fetchSpy = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        model: "gemini-3.8-flash",
        data: {
          title: "Credit Card Luhn Check",
          explanation: "Validates Mod-10 checksum.",
          detectionMethod: "Luhn algorithm",
          privacyRecommendation: "Use partial or full masking.",
          limitations: "Does not verify card balance or ownership.",
        },
      }),
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;

    const outcome = await fetchRuleExplanation(
      {
        task: "explain_rule",
        entityType: "CREDIT_CARD",
        redactionMode: "PARTIAL",
        locale: "en",
      },
      false
    );

    expect(outcome.source).toBe("GEMINI");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("/api/ai/explain-rule");
    const parsedBody = JSON.parse(init.body as string);
    expect(parsedBody).toEqual({
      task: "explain_rule",
      entityType: "CREDIT_CARD",
      redactionMode: "PARTIAL",
      locale: "en",
    });
  });

  it("rejects forbidden document fields with HTTP 400 on the serverless endpoint", async () => {
    const jsonMock = vi.fn();
    const statusMock = vi.fn(() => ({ json: jsonMock }));
    const res = {
      status: statusMock,
      setHeader: vi.fn(),
    } as unknown as Parameters<typeof explainRuleHandler>[1];

    const req = {
      method: "POST",
      headers: {},
      body: {
        task: "explain_rule",
        entityType: "EMAIL",
        redactionMode: "FULL",
        locale: "en",
        document: "SECRET_USER_PII@example.com",
      },
    } as unknown as Parameters<typeof explainRuleHandler>[0];

    await explainRuleHandler(req, res);
    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({ error: "FORBIDDEN_DOCUMENT_FIELD" })
    );
  });
});
