import { describe, expect, it } from "vitest";
import { isValidLuhn } from "../../../src/engine/validation/luhn";
import {
  isValidIPv4,
  isValidIPv6,
  normalizeIPv6,
} from "../../../src/engine/validation/ipValidation";

describe("Luhn and IP Validation", () => {
  it("accepts valid credit card numbers and rejects invalid Luhn candidates (Test 2)", () => {
    expect(isValidLuhn("4111 1111 1111 1111")).toBe(true);
    expect(isValidLuhn("4111111111111111")).toBe(true);
    expect(isValidLuhn("1234 5678 9012 3456")).toBe(false);
    expect(isValidLuhn("0000 0000 0000 0000")).toBe(false);
    expect(isValidLuhn("411111111111")).toBe(false); // < 13 digits
  });

  it("validates IPv4 octets strictly and rejects out-of-range octets (Test 5)", () => {
    expect(isValidIPv4("192.168.1.1")).toBe(true);
    expect(isValidIPv4("10.0.0.1")).toBe(true);
    expect(isValidIPv4("999.999.999.999")).toBe(false);
    expect(isValidIPv4("256.1.1.1")).toBe(false);
  });

  it("validates compressed and full IPv6 addresses via ipaddr.js (Test 5)", () => {
    expect(isValidIPv6("2001:db8::1")).toBe(true);
    expect(isValidIPv6("::1")).toBe(true);
    expect(isValidIPv6("fe80::1")).toBe(true);
    expect(isValidIPv6("2001:db8:::1")).toBe(false);
    expect(isValidIPv6("192.168.1.1")).toBe(false);
    expect(normalizeIPv6("2001:0db8::1")).toBe("2001:db8:0:0:0:0:0:1");
  });
});
