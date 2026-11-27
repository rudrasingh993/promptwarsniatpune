const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_REGEX = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

export function isValidPanFormat(value: string): boolean {
  return PAN_REGEX.test(value.toUpperCase());
}

export function isValidEmailFormat(value: string): boolean {
  if (value.length > 254) return false;
  const parts = value.split("@");
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || !domain || local.length > 64) return false;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  if (domain.startsWith("-") || domain.endsWith("-") || domain.includes("..")) return false;
  return EMAIL_REGEX.test(value);
}

export function isValidAadhaarFormat(digits: string): boolean {
  if (!/^\d{12}$/.test(digits)) {
    return false;
  }
  // Reject repeated identical digits such as 000000000000 or 111111111111
  if (/^(\d)\1{11}$/.test(digits)) {
    return false;
  }
  return true;
}

export function normalizeIndianPhoneDigits(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let tenDigits = digits;

  if (digits.length === 12 && digits.startsWith("91")) {
    tenDigits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    tenDigits = digits.slice(1);
  } else if (digits.length !== 10) {
    return null;
  }

  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }

  // Reject trivial all-repeated digits like 9999999999 or 6666666666
  if (/^(\d)\1{9}$/.test(tenDigits)) {
    return null;
  }

  return tenDigits;
}
