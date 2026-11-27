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
import { Tabs } from "../../src/components/common/Tabs";
import { RedactionModeSelector } from "../../src/components/redaction/RedactionModeSelector";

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

describe("Pages, Landmarks & Keyboard Accessibility", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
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
    vi.restoreAllMocks();
  });

  it("renders LandingPage with skip link, main landmark, and primary CTA", () => {
    wrapWithProviders(<LandingPage />);
    expect(
      screen.getAllByRole("link", { name: /Skip to main content/i }).length
    ).toBeGreaterThan(0);
    expect(screen.getByRole("main")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Your Sensitive Data Deserves Better Protection/i })
    ).toBeInTheDocument();
  });

  it("renders documentation, security, history, prompt log, and settings pages cleanly", async () => {
    wrapWithProviders(<HowItWorksPage />);
    expect(
      screen.getByRole("heading", { name: /How PrivacyShield Detects and Sanitizes PII Locally/i })
    ).toBeInTheDocument();

    wrapWithProviders(<SecurityPage />);
    expect(
      screen.getByRole("heading", { name: /Zero-Upload Privacy Model & Security Boundaries/i })
    ).toBeInTheDocument();

    wrapWithProviders(<HistoryPage />);
    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Local Audit History/i })).toBeInTheDocument();
    });

    wrapWithProviders(<PromptLogPage />);
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Prompt Log & Rule Assistant/i })
      ).toBeInTheDocument();
    });

    wrapWithProviders(<SettingsPage />);
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /Application Settings & Privacy Controls/i })
      ).toBeInTheDocument();
    });
  });

  it("supports keyboard arrow navigation on Tabs and RedactionModeSelector", () => {
    let activeTab = "one";
    const onTabChange = (next: string) => {
      activeTab = next;
    };

    const { rerender } = render(
      <Tabs
        activeId={activeTab}
        onChange={onTabChange}
        items={[
          { id: "one", label: "First" },
          { id: "two", label: "Second" },
        ]}
      />
    );

    const firstTab = screen.getByRole("tab", { name: "First" });
    fireEvent.keyDown(firstTab, { key: "ArrowRight" });
    expect(activeTab).toBe("two");

    rerender(
      <Tabs
        activeId={activeTab}
        onChange={onTabChange}
        items={[
          { id: "one", label: "First" },
          { id: "two", label: "Second" },
        ]}
      />
    );
    expect(screen.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true");

    let mode: "FULL" | "PARTIAL" | "PSEUDONYMIZATION" = "FULL";
    render(
      <RedactionModeSelector
        selectedMode={mode}
        onSelect={(m) => {
          mode = m;
        }}
      />
    );

    const fullRadio = screen.getByRole("radio", { name: /Full Mask/i });
    fireEvent.keyDown(fullRadio, { key: "ArrowDown" });
    expect(mode).toBe("PARTIAL");
  });
});
