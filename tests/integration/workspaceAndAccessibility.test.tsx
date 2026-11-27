import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../../src/app/providers/ThemeProvider";
import { ToastProvider } from "../../src/app/providers/ToastProvider";
import { WorkspaceProvider } from "../../src/context/WorkspaceContext";
import { LandingPage } from "../../src/pages/LandingPage";
import { HowItWorksPage } from "../../src/pages/HowItWorksPage";
import { SecurityPage } from "../../src/pages/SecurityPage";
import { HistoryPage } from "../../src/pages/HistoryPage";
import { PromptLogPage } from "../../src/pages/PromptLogPage";
import { SettingsPage } from "../../src/pages/SettingsPage";
import { WorkspacePage } from "../../src/pages/WorkspacePage";
import { Tabs } from "../../src/components/common/Tabs";
import { RedactionModeSelector } from "../../src/components/redaction/RedactionModeSelector";
import { PrivacyIndicator } from "../../src/components/layout/PrivacyIndicator";
import { Tooltip } from "../../src/components/common/Tooltip";
import { ErrorState } from "../../src/components/common/ErrorState";
import { LoadingIndicator, ProgressBar } from "../../src/components/common/Feedback";
import { RuleExplanation } from "../../src/components/prompt-log/RuleExplanation";
import { resetGeminiAvailabilityCache } from "../../src/services/geminiService";

function wrapWithProviders(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <ToastProvider>
          <WorkspaceProvider>{ui}</WorkspaceProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>
  );
}

describe("Pages, Workspace Workflow & WCAG Accessibility", () => {
  const originalFetch = globalThis.fetch;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    resetGeminiAvailabilityCache();
    URL.createObjectURL = vi.fn(() => "blob:privacyshield-test");
    URL.revokeObjectURL = vi.fn();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        configured: false,
        services: { geminiGenAI: false, cloudFirestore: false, cloudRunReady: true },
        region: "asia-south1",
      }),
    }) as unknown as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it("renders all application routes with accessible landmarks", async () => {
    wrapWithProviders(<LandingPage />);
    expect(screen.getAllByRole("link", { name: /Skip to main content/i }).length).toBeGreaterThan(
      0
    );
    expect(screen.getByRole("main")).toBeInTheDocument();

    wrapWithProviders(<HowItWorksPage />);
    wrapWithProviders(<SecurityPage />);
    wrapWithProviders(<HistoryPage />);
    wrapWithProviders(<PromptLogPage />);
    wrapWithProviders(<SettingsPage />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Application Settings & Privacy Controls/i })
      ).toBeInTheDocument();
    });
  });

  it("supports keyboard arrow navigation on Tabs, RadioGroup, PrivacyIndicator, and Tooltip", () => {
    let activeTab = "one";
    render(
      <div>
        <Tabs
          activeId={activeTab}
          onChange={(next) => {
            activeTab = next;
          }}
          items={[
            { id: "one", label: "First" },
            { id: "two", label: "Second" },
          ]}
        />
        <RedactionModeSelector selectedMode="FULL" onSelect={() => {}} />
        <PrivacyIndicator />
        <Tooltip content="Helpful rule tip">
          <button type="button">Hover target</button>
        </Tooltip>
        <ErrorState message="Sample validation warning" />
        <ProgressBar value={65} label="Reading file" />
        <LoadingIndicator label="Scanning locally" />
      </div>
    );

    fireEvent.keyDown(screen.getByRole("tab", { name: "First" }), { key: "ArrowRight" });
    expect(activeTab).toBe("two");

    fireEvent.click(screen.getByRole("button", { name: /Local processing privacy status/i }));
    expect(screen.getByText(/Zero-Upload Architecture/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });

    expect(screen.getByRole("alert")).toHaveTextContent("Sample validation warning");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "65");
  });

  it("executes full workspace flow: sample load, modes, CSV table, export, and clear session", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: writeTextMock },
    });

    wrapWithProviders(<WorkspacePage />);

    fireEvent.click(screen.getByRole("button", { name: /Load Sample Data/i }));
    fireEvent.click(screen.getByRole("radio", { name: /Consistent Pseudonymization/i }));
    expect(screen.getAllByText(/EMAIL_001/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("tab", { name: /Categories/i }));
    expect(screen.getByText("Indian Mobile")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Matches/i }));
    expect(screen.getAllByText(/Luhn Valid/i).length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("tab", { name: /Statistics/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Audit & Export/i }));
    fireEvent.click(screen.getByRole("button", { name: /Download Sanitized File/i }));

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: /Clear Session/i }));
    const confirmBtns = screen.getAllByRole("button", { name: /Clear Session/i });
    fireEvent.click(confirmBtns[confirmBtns.length - 1]);

    await waitFor(() => {
      expect((screen.getByLabelText(/Source Document Editor/i) as HTMLTextAreaElement).value).toBe(
        ""
      );
    });

    fireEvent.click(screen.getByRole("button", { name: /Banking CSV/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Comparison/i }));
    const csvTab = await screen.findByRole("tab", { name: /CSV Table/i });
    fireEvent.click(csvTab);
    expect(screen.getByLabelText(/Structured CSV row and column comparison/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Copy Sanitized/i }));
    await waitFor(() => expect(writeTextMock).toHaveBeenCalledTimes(1));

    wrapWithProviders(<RuleExplanation initialEntityType="CREDIT_CARD" />);
    fireEvent.change(screen.getByLabelText(/Language/i), { target: { value: "hi" } });
    fireEvent.click(screen.getByRole("button", { name: /Explain Rule/i }));
    await waitFor(() => expect(screen.getAllByText(/लुहन/i).length).toBeGreaterThan(0));
  });
});
