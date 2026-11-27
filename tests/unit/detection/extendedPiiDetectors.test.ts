import { describe, expect, it } from "vitest";
import { detectPII } from "../../../src/engine/detection";
import { applyOffsetReplacements } from "../../../src/engine/redaction";
import { isValidGstinChecksum } from "../../../src/engine/validation/formatValidation";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";

const ALL_ENABLED = DEFAULT_REDACTION_SETTINGS.enabledCategories;

describe("Extended PII Categories (GSTIN, Passport, IFSC, UPI, MAC, IMEI, API Key)", () => {
  it("validates GSTIN Mod-36 checksum and prioritizes GSTIN over embedded PAN", () => {
    expect(isValidGstinChecksum("27AAPFU0939F1ZV")).toBe(true);
    expect(isValidGstinChecksum("27AAPFU0939F1Z0")).toBe(false);

    const res = detectPII("Merchant GSTIN: 27AAPFU0939F1ZV | Invalid: 27AAPFU0939F1Z0", ALL_ENABLED);
    expect(res.entities).toHaveLength(1);
    expect(res.entities[0]).toMatchObject({
      type: "GSTIN",
      value: "27AAPFU0939F1ZV",
    });
    // Ensure embedded PAN inside valid GSTIN was NOT duplicated
    expect(res.stats.countsByCategory.PAN).toBe(0);
  });

  it("detects Indian Passport, IFSC, UPI ID (prioritized over EMAIL), MAC, IMEI, and API Keys", () => {
    const text = [
      "Passport: K1234567",
      "IFSC: HDFC0001234",
      "UPI: rahul.pay@okicici",
      "MAC: 00:1A:2B:3C:4D:5E",
      "IMEI: 490154203237518",
      "Invalid IMEI: 123456789012345",
      "Token: ghp_1234567890abcdef1234567890abcdef1234",
    ].join("\n");

    const res = detectPII(text, ALL_ENABLED);
    expect(res.stats.countsByCategory.PASSPORT).toBe(1);
    expect(res.stats.countsByCategory.IFSC).toBe(1);
    expect(res.stats.countsByCategory.UPI_ID).toBe(1);
    expect(res.stats.countsByCategory.EMAIL).toBe(0);
    expect(res.stats.countsByCategory.MAC_ADDRESS).toBe(1);
    expect(res.stats.countsByCategory.IMEI).toBe(1);
    expect(res.stats.countsByCategory.API_KEY).toBe(1);

    const partial = applyOffsetReplacements(text, res.entities, {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "PARTIAL",
    });
    expect(partial.sanitizedText).toContain("KXXXXX67");
    expect(partial.sanitizedText).toContain("HDFC0XXXX34");
    expect(partial.sanitizedText).toContain("r***@okicici");
    expect(partial.sanitizedText).toContain("xx:xx:xx:xx:4d:5e");
    expect(partial.sanitizedText).toContain("XXXXXXXXXXX7518");
    expect(partial.sanitizedText).toContain("ghp_...1234");
  });
});
