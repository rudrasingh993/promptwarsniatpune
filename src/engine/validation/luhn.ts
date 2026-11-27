/**
 * Validates a numeric string candidate using the Luhn (Mod-10) algorithm.
 * Only accepts 13 to 19 numeric digits and rejects all-zero sequences.
 */
export function extractDigits(input: string): string {
  return input.replace(/\D/g, "");
}

export function isValidLuhn(candidate: string): boolean {
  const digits = extractDigits(candidate);

  if (digits.length < 13 || digits.length > 19) {
    return false;
  }

  // Reject trivial all-zero strings that mathematically satisfy mod 10
  if (/^0+$/.test(digits)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (Number.isNaN(digit)) {
      return false;
    }

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}
