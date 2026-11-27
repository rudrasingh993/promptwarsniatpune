import type { DetectedEntity } from "../types/entities";
import type { RedactionSettings } from "../../schemas/redaction.schema";
import { clamp } from "../../utils/helpers";

export function maskEmailPartial(value: string, visibleChars: number): string {
  const atIndex = value.indexOf("@");
  if (atIndex === -1) return "***";

  const local = value.slice(0, atIndex);
  const domain = value.slice(atIndex + 1);

  if (local.length <= 1) {
    return `*@${domain}`;
  }

  const keep = clamp(visibleChars, 0, Math.max(0, local.length - 1));
  const prefix = local.slice(0, keep);
  return `${prefix}***@${domain}`;
}

export function maskPhonePartial(normalizedDigits: string, visibleDigits: number): string {
  const digits = normalizedDigits.replace(/\D/g, "");
  const canonical = digits.length >= 10 ? digits.slice(-10) : digits;
  const keep = clamp(visibleDigits, 0, Math.min(4, canonical.length - 1));
  const maskCount = canonical.length - keep;
  return `${"X".repeat(maskCount)}${canonical.slice(maskCount)}`;
}

export function maskPanPartial(normalizedPan: string): string {
  const upper = normalizedPan.toUpperCase();
  if (upper.length !== 10) return "XXXXXXXXXX";
  // Preserves 1st character and last 5 characters (e.g. ABCDE1234F -> AXXXX1234F)
  return `${upper[0]}XXXX${upper.slice(5)}`;
}

export function maskAadhaarPartial(normalizedDigits: string, visibleDigits: number): string {
  const digits = normalizedDigits.replace(/\D/g, "");
  const padded = digits.length === 12 ? digits : digits.padStart(12, "0").slice(-12);
  const keep = clamp(visibleDigits, 0, 4);
  const maskCount = 12 - keep;
  const combined = `${"X".repeat(maskCount)}${padded.slice(maskCount)}`;
  return `${combined.slice(0, 4)} ${combined.slice(4, 8)} ${combined.slice(8, 12)}`;
}

export function maskCreditCardPartial(normalizedDigits: string, visibleDigits: number): string {
  const digits = normalizedDigits.replace(/\D/g, "");
  const keep = clamp(visibleDigits, 0, Math.min(4, digits.length - 4));
  const maskCount = Math.max(0, digits.length - keep);
  const combined = `${"X".repeat(maskCount)}${digits.slice(maskCount)}`;

  const groups: string[] = [];
  for (let i = 0; i < combined.length; i += 4) {
    groups.push(combined.slice(i, i + 4));
  }
  return groups.join("-");
}

export function maskIPv4Partial(normalizedIp: string): string {
  const parts = normalizedIp.split(".");
  if (parts.length !== 4) return "xxx.xxx.xxx.xxx";
  return `xxx.xxx.xxx.${parts[3]}`;
}

export function maskIPv6Partial(value: string): string {
  const doubleColonIdx = value.indexOf("::");
  if (doubleColonIdx !== -1) {
    const left = value.slice(0, doubleColonIdx);
    const right = value.slice(doubleColonIdx + 2);
    const leftParts = left ? left.split(":").map(() => "xxxx") : ["xxxx"];
    const rightParts = right ? right.split(":") : [];
    if (rightParts.length <= 1) {
      return `${leftParts.join(":")}::${rightParts[0] ?? "x"}`;
    }
    const maskedRight = rightParts.map((part, idx) =>
      idx === rightParts.length - 1 ? part : "xxxx"
    );
    return `${leftParts.join(":")}::${maskedRight.join(":")}`;
  }

  const parts = value.split(":");
  if (parts.length < 2) return "xxxx::xxxx";
  return parts
    .map((part, idx) => (idx === parts.length - 1 ? part : "xxxx"))
    .join(":");
}

export function applyPartialMask(
  entity: DetectedEntity,
  settings: RedactionSettings
): string {
  switch (entity.type) {
    case "EMAIL":
      return maskEmailPartial(entity.value, settings.visibleEmailCharacters);
    case "PHONE":
      return maskPhonePartial(entity.normalizedValue, settings.visiblePhoneDigits);
    case "PAN":
      return maskPanPartial(entity.normalizedValue);
    case "AADHAAR":
      return maskAadhaarPartial(entity.normalizedValue, settings.visibleAadhaarDigits);
    case "CREDIT_CARD":
      return maskCreditCardPartial(entity.normalizedValue, settings.visibleCardDigits);
    case "IPV4":
      return maskIPv4Partial(entity.normalizedValue);
    case "IPV6":
      return maskIPv6Partial(entity.value);
    case "GSTIN": {
      const g = entity.normalizedValue;
      return `${g.slice(0, 2)}XXXXXXXXXX${g.slice(-3)}`;
    }
    case "PASSPORT": {
      const p = entity.normalizedValue;
      return `${p[0]}XXXXX${p.slice(-2)}`;
    }
    case "IFSC": {
      const i = entity.normalizedValue;
      return `${i.slice(0, 4)}0XXXX${i.slice(-2)}`;
    }
    case "UPI_ID":
      return maskEmailPartial(entity.value, settings.visibleEmailCharacters);
    case "MAC_ADDRESS": {
      const sep = entity.value.includes("-") ? "-" : ":";
      const parts = entity.normalizedValue.split(":");
      return `xx${sep}xx${sep}xx${sep}xx${sep}${parts[4] ?? "xx"}${sep}${parts[5] ?? "xx"}`;
    }
    case "IMEI": {
      const imei = entity.normalizedValue;
      return `XXXXXXXXXXX${imei.slice(-4)}`;
    }
    case "API_KEY": {
      const k = entity.value;
      return `${k.slice(0, 4)}...${k.slice(-4)}`;
    }
  }
}
