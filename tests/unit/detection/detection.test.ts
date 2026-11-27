import { describe, expect, it } from "vitest";
import { detectPII } from "../../../src/engine/detection";
import { DEFAULT_REDACTION_SETTINGS } from "../../../src/utils/constants";
import { SAMPLE_DEMO_DOCUMENT } from "../../../src/data/sampleData";

const ALL_ENABLED = DEFAULT_REDACTION_SETTINGS.enabledCategories;

describe("PII Detection Engine", () => {
  it("detects email addresses without trailing punctuation", () => {
    const res = detectPII("Reach out to rahul.sharma@company.in, or admin@org.org.", ALL_ENABLED);
    expect(res.entities).toHaveLength(2);
    expect(res.entities[0]).toMatchObject({
      type: "EMAIL",
      value: "rahul.sharma@company.in",
    });
    expect(res.entities[1]).toMatchObject({
      type: "EMAIL",
      value: "admin@org.org",
    });
  });

  it("detects Indian mobile phone representations and ignores dates", () => {
    const text = "Call 9876543210, +91 9876543210, +91-9876543210, 09876543210 on 2026-11-27.";
    const res = detectPII(text, ALL_ENABLED);
    expect(res.stats.countsByCategory.PHONE).toBe(4);
    expect(res.stats.uniqueByCategory.PHONE).toBe(1);
  });

  it("detects PAN format identifiers (Test 3)", () => {
    const res = detectPII("Tax ID: ABCDE1234F", ALL_ENABLED);
    expect(res.entities).toHaveLength(1);
    expect(res.entities[0]).toMatchObject({
      type: "PAN",
      value: "ABCDE1234F",
      normalizedValue: "ABCDE1234F",
    });
  });

  it("detects Aadhaar format and rejects repeated identical digits (Test 4)", () => {
    const res = detectPII("Valid: 1234 5678 9012 | Repeated: 1111 1111 1111", ALL_ENABLED);
    expect(res.entities).toHaveLength(1);
    expect(res.entities[0]).toMatchObject({
      type: "AADHAAR",
      value: "1234 5678 9012",
      normalizedValue: "123456789012",
    });
  });

  it("validates IPv4 and IPv6 while rejecting invalid octets (Test 5)", () => {
    const res = detectPII("192.168.1.1 999.999.999.999 2001:db8::1", ALL_ENABLED);
    expect(res.entities.map((e) => [e.type, e.value])).toEqual([
      ["IPV4", "192.168.1.1"],
      ["IPV6", "2001:db8::1"],
    ]);
  });

  it("enforces Luhn check on credit cards and resolves overlapping spans cleanly (Test 2 & Test 6)", () => {
    const res = detectPII("4111 1111 1111 1111 1234 5678 9012 3456", ALL_ENABLED);
    expect(res.entities).toHaveLength(1);
    expect(res.entities[0]).toMatchObject({
      type: "CREDIT_CARD",
      value: "4111 1111 1111 1111",
    });
    expect(res.stats.rejectedCreditCardCandidates).toBe(1);
    // Ensure no overlapping PHONE or AADHAAR duplicate was emitted
    expect(res.stats.countsByCategory.PHONE).toBe(0);
    expect(res.stats.countsByCategory.AADHAAR).toBe(0);
  });

  it("processes the complete synthetic demo document accurately", () => {
    const res = detectPII(SAMPLE_DEMO_DOCUMENT, ALL_ENABLED);
    expect(res.stats.countsByCategory.EMAIL).toBe(3);
    expect(res.stats.uniqueByCategory.EMAIL).toBe(1);
    expect(res.stats.countsByCategory.PHONE).toBe(1);
    expect(res.stats.countsByCategory.IPV4).toBe(1);
    expect(res.stats.countsByCategory.IPV6).toBe(1);
    expect(res.stats.countsByCategory.PAN).toBe(1);
    expect(res.stats.countsByCategory.AADHAAR).toBe(1);
    expect(res.stats.countsByCategory.CREDIT_CARD).toBe(2);
    expect(res.stats.uniqueByCategory.CREDIT_CARD).toBe(1);
    expect(res.stats.rejectedCreditCardCandidates).toBe(1);
  });
});
