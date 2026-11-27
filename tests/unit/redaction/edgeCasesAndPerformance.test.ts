import { describe, expect, it } from "vitest";
import { detectPII } from "../../../src/engine/detection";
import { applyOffsetReplacements } from "../../../src/engine/redaction";
import {
  maskAadhaarPartial,
  maskCreditCardPartial,
  maskEmailPartial,
  maskIPv6Partial,
  maskPhonePartial,
} from "../../../src/engine/redaction/partialMask";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";

describe("Redaction Edge Cases, Overlap Matrix & O(N) Efficiency", () => {
  it("handles partial masking edge cases safely without leaking identifiers", () => {
    expect(maskEmailPartial("a@domain.in", 2)).toBe("*@domain.in");
    expect(maskEmailPartial("rahul@gmail.com", 0)).toBe("***@gmail.com");
    expect(maskPhonePartial("9876543210", 0)).toBe("XXXXXXXXXX");
    expect(maskAadhaarPartial("123456789012", 2)).toBe("XXXX XXXX XX12");
    expect(maskCreditCardPartial("4111111111111111", 0)).toBe("XXXX-XXXX-XXXX-XXXX");
    expect(maskIPv6Partial("::1")).toBe("xxxx::1");
    expect(maskIPv6Partial("2001:0db8:85a3:0000:0000:8a2e:0370:7334")).toBe(
      "xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:xxxx:7334"
    );
  });

  it("prevents emails containing 10-digit numbers from matching as phones", () => {
    const text = "Send invoice to 9876543210@billing.example.in today.";
    const detection = detectPII(text, DEFAULT_REDACTION_SETTINGS.enabledCategories);
    expect(detection.entities).toHaveLength(1);
    expect(detection.entities[0].type).toBe("EMAIL");
  });

  it("executes linear O(N) detection and replacement cleanly on large documents", () => {
    const block =
      "User demo@example.test | Mobile +91 9876543210 | PAN ABCDE1234F | IP 192.168.1.10\n";
    const largeDoc = block.repeat(250); // 1,000 PII entities across ~20 KB

    const start = performance.now();
    const detection = detectPII(largeDoc, DEFAULT_REDACTION_SETTINGS.enabledCategories);
    const redaction = applyOffsetReplacements(largeDoc, detection.entities, {
      ...DEFAULT_REDACTION_SETTINGS,
      mode: "PSEUDONYMIZATION",
    });
    const elapsed = performance.now() - start;

    expect(detection.stats.totalOccurrences).toBe(1000);
    expect(detection.stats.uniqueEntities).toBe(4);
    expect(redaction.replacementCount).toBe(1000);
    expect(redaction.sanitizedText).not.toContain("demo@example.test");
    expect(redaction.sanitizedText).toContain("EMAIL_001");
    expect(elapsed).toBeLessThan(1500);
  });
});
