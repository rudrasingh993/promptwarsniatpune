import { describe, expect, it } from "vitest";
import { detectPII } from "../../../src/engine/detection";
import { applyOffsetReplacements } from "../../../src/engine/redaction";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";
import type { RedactionSettings } from "../../../src/schemas/redaction.schema";

describe("Redaction Engine", () => {
  it("applies Full Mask with configurable replacement label", () => {
    const text = "Email: rahul@gmail.com | PAN: ABCDE1234F";
    const det = detectPII(text, DEFAULT_REDACTION_SETTINGS.enabledCategories);
    const res = applyOffsetReplacements(text, det.entities, {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "FULL",
      replacementLabel: "[MASKED]",
    });

    expect(res.sanitizedText).toBe("Email: [MASKED] | PAN: [MASKED]");
    expect(res.replacementCount).toBe(2);
  });

  it("applies category-specific Partial Masking accurately", () => {
    const text =
      "Email: rahul@gmail.com | Phone: 9876543210 | PAN: ABCDE1234F | Aadhaar: 123456789012 | Card: 4111111111111111 | IPv4: 192.168.1.10 | IPv6: 2001:db8::1";
    const det = detectPII(text, DEFAULT_REDACTION_SETTINGS.enabledCategories);
    const settings: RedactionSettings = {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "PARTIAL",
    };
    const res = applyOffsetReplacements(text, det.entities, settings);

    expect(res.sanitizedText).toContain("r***@gmail.com");
    expect(res.sanitizedText).toContain("XXXXXX3210");
    expect(res.sanitizedText).toContain("AXXXX1234F");
    expect(res.sanitizedText).toContain("XXXX XXXX 9012");
    expect(res.sanitizedText).toContain("XXXX-XXXX-XXXX-1111");
    expect(res.sanitizedText).toContain("xxx.xxx.xxx.10");
    expect(res.sanitizedText).toContain("xxxx:xxxx::1");
  });

  it("produces consistent pseudonyms for repeated emails (Test 1)", () => {
    const text = "Contact demo@example.test. Send another notification to demo@example.test.";
    const det = detectPII(text, DEFAULT_REDACTION_SETTINGS.enabledCategories);
    const res = applyOffsetReplacements(text, det.entities, {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "PSEUDONYMIZATION",
    });

    expect(res.sanitizedText).toBe(
      "Contact EMAIL_001. Send another notification to EMAIL_001."
    );
  });

  it("preserves offset accuracy across multiple entities and leaves unselected categories intact (Test 7)", () => {
    const text = "Start ABCDE1234F middle 192.168.1.1 end 9876543210!";
    const categories = {
      ...DEFAULT_REDACTION_SETTINGS.enabledCategories,
      IPV4: false, // unselected category must remain unchanged
    };
    const det = detectPII(text, categories);
    const res = applyOffsetReplacements(text, det.entities, {
      ...DEFAULT_REDACTION_SETTINGS,
      enabledCategories: categories,
      mode: "PSEUDONYMIZATION",
    });

    expect(res.sanitizedText).toBe("Start PAN_001 middle 192.168.1.1 end PHONE_001!");
    expect(res.replacements[0]).toMatchObject({
      originalStart: 6,
      originalEnd: 16,
      replacement: "PAN_001",
    });
    expect(res.replacements[1]).toMatchObject({
      originalStart: 40,
      originalEnd: 50,
      replacement: "PHONE_001",
    });
  });
});
