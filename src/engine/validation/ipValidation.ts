import ipaddr from "ipaddr.js";

export function isValidIPv4(candidate: string): boolean {
  try {
    return ipaddr.IPv4.isValidFourPartDecimal(candidate);
  } catch {
    return false;
  }
}

export function normalizeIPv4(candidate: string): string {
  try {
    const parsed = ipaddr.IPv4.parse(candidate);
    return parsed.toString();
  } catch {
    return candidate.trim();
  }
}

export function isValidIPv6(candidate: string): boolean {
  if (!candidate.includes(":")) {
    return false;
  }

  try {
    if (!ipaddr.IPv6.isValid(candidate)) {
      return false;
    }
    const parsed = ipaddr.IPv6.parse(candidate);
    return parsed.kind() === "ipv6";
  } catch {
    return false;
  }
}

export function normalizeIPv6(candidate: string): string {
  try {
    const parsed = ipaddr.IPv6.parse(candidate);
    return parsed.toNormalizedString().toLowerCase();
  } catch {
    return candidate.trim().toLowerCase();
  }
}
