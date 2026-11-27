import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { ThemeProvider } from "../../src/app/providers/ThemeProvider";
import { ToastProvider } from "../../src/app/providers/ToastProvider";
import { WorkspaceProvider } from "../../src/context/WorkspaceContext";
import { WorkspacePage } from "../../src/pages/WorkspacePage";
import { formatDuration, formatFileSize, formatShortDate, formatTimestamp } from "../../src/utils/formatters";
import { recordAuditSummary } from "../../src/services/auditService";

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

describe("Workspace End-to-End Workflow, Export & Utilities", () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => "blob:privacyshield-test");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it("walks through sample loading, mode switching, tabs, statistics, export, and clear session", async () => {
    renderWorkspace();

    // Load sample data
    fireEvent.click(screen.getByRole("button", { name: /Load Sample Data/i }));

    // Switch to Consistent Pseudonymization
    fireEvent.click(screen.getByRole("radio", { name: /Consistent Pseudonymization/i }));
    expect(screen.getAllByText(/EMAIL_001/i).length).toBeGreaterThan(0);

    // Inspect Categories and Matches tabs
    fireEvent.click(screen.getByRole("tab", { name: /Categories/i }));
    expect(screen.getByText("Indian Mobile")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Matches/i }));
    expect(screen.getAllByText(/Luhn Valid/i).length).toBeGreaterThan(0);

    // Switch Right tabs: Inline Diff, Statistics, Audit & Export
    fireEvent.click(screen.getByRole("tab", { name: /Inline Diff/i }));
    fireEvent.click(screen.getByRole("tab", { name: /Statistics/i }));
    expect(screen.getByText(/Total Occurrences/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Audit & Export/i }));
    expect(screen.getByText(/Pre-Export Audit Summary/i)).toBeInTheDocument();

    // Trigger local Blob download
    const downloadBtn = screen.getByRole("button", { name: /Download Sanitized File/i });
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
      expect(screen.getByText(/Sanitized export complete/i)).toBeInTheDocument();
    });

    // Clear session via ConfirmDialog
    fireEvent.click(screen.getByRole("button", { name: /Clear Session/i }));
    const confirmBtns = screen.getAllByRole("button", { name: /Clear Session/i });
    fireEvent.click(confirmBtns[confirmBtns.length - 1]);

    await waitFor(() => {
      const textarea = screen.getByLabelText(/Source Document Editor/i) as HTMLTextAreaElement;
      expect(textarea.value).toBe("");
      expect(screen.getByText(/No document loaded\./i)).toBeInTheDocument();
    });

    // Test loading multi-domain sample presets (Banking CSV & Cyber Incident) and font-size A+ control
    fireEvent.click(screen.getByRole("button", { name: /Banking CSV/i }));
    await waitFor(() => {
      expect(screen.getByText(/synthetic-fintech-tickets\.csv/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Increase text size/i }));
    expect(document.documentElement.style.fontSize).toBe("17px");
  });

  it("formats sizes, timestamps, durations, and builds valid aggregate audit summaries", async () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(2 * 1024 * 1024)).toBe("2.00 MB");
    expect(formatDuration(undefined)).toBe("—");
    expect(formatDuration(0.4)).toBe("< 1 ms");
    expect(formatDuration(120)).toBe("120 ms");
    expect(formatDuration(1500)).toBe("1.50 s");
    expect(formatTimestamp(1700000000000).length).toBeGreaterThan(0);
    expect(formatShortDate(1700000000000).length).toBeGreaterThan(0);

    const record = await recordAuditSummary({
      sourceType: "TEXT",
      redactionMode: "FULL",
      stats: {
        totalOccurrences: 2,
        uniqueEntities: 2,
        countsByCategory: {
          EMAIL: 1,
          PHONE: 1,
          IPV4: 0,
          IPV6: 0,
          PAN: 0,
          AADHAAR: 0,
          CREDIT_CARD: 0,
        },
        uniqueByCategory: {
          EMAIL: 1,
          PHONE: 1,
          IPV4: 0,
          IPV6: 0,
          PAN: 0,
          AADHAAR: 0,
          CREDIT_CARD: 0,
        },
        rejectedCreditCardCandidates: 0,
      },
      replacementCount: 2,
      successfulExport: true,
    });

    expect(record.totalOccurrences).toBe(2);
    expect(record.successfulExport).toBe(true);
  });
});
