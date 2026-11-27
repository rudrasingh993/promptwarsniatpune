import { describe, expect, it } from "vitest";
import {
  parseCsvContent,
  processCsvDocument,
  sanitizeCsvFormulaCell,
  serializeCsvData,
} from "../../../src/services/csvService";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";

describe("CSV Parsing, Sanitization & Formula Protection", () => {
  it("preserves quoted values, commas, empty cells, and multi-line rows (Test 8)", () => {
    const csvInput = [
      'name,email,phone,notes',
      '"Sharma, Rahul",rahul@example.test,9876543210,"Line 1',
      'Line 2"',
      'EmptyUser,,,"No PII here"',
    ].join("\n");

    const parsed = parseCsvContent(csvInput);
    expect(parsed.headers).toEqual(["name", "email", "phone", "notes"]);
    expect(parsed.rows).toHaveLength(2);
    expect(parsed.rows[0][0]).toBe("Sharma, Rahul");
    expect(parsed.rows[0][3]).toBe("Line 1\nLine 2");
    expect(parsed.rows[1][1]).toBe("");

    const bundle = processCsvDocument(parsed, {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "PSEUDONYMIZATION",
      scanCsvHeaders: false,
    });

    expect(bundle.sanitizedCsvData.headers).toEqual(["name", "email", "phone", "notes"]);
    expect(bundle.sanitizedCsvData.rows[0][0]).toBe("Sharma, Rahul");
    expect(bundle.sanitizedCsvData.rows[0][1]).toBe("EMAIL_001");
    expect(bundle.sanitizedCsvData.rows[0][2]).toBe("PHONE_001");
    expect(bundle.sanitizedCsvData.rows[0][3]).toBe("Line 1\nLine 2");
    expect(bundle.sanitizedCsvData.rows[1][1]).toBe("");

    const roundTrip = parseCsvContent(serializeCsvData(bundle.sanitizedCsvData, true));
    expect(roundTrip.rows).toHaveLength(2);
    expect(roundTrip.rows[0][0]).toBe("Sharma, Rahul");
  });

  it("neutralizes spreadsheet formula injection prefixes on CSV export", () => {
    expect(sanitizeCsvFormulaCell("=cmd|'/C calc'!A0")).toBe("'=cmd|'/C calc'!A0");
    expect(sanitizeCsvFormulaCell("@SUM(1+1)")).toBe("'@SUM(1+1)");
    expect(sanitizeCsvFormulaCell("+cmd")).toBe("'+cmd");
    expect(sanitizeCsvFormulaCell("-42.5")).toBe("-42.5");
  });
});
