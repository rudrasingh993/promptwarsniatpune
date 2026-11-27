import type { CandidateMatch } from "../types/entities";

const UPI_HANDLES =
  "okicici|oksbi|okaxis|okhdfcbank|ybl|ibl|axl|paytm|upi|apl|pingpay|icici|sbi|hdfcbank|kotak|axisbank|indus|airtel|jio|fbl|federal|bob|barodapay|freecharge|mobikwik|slice|cred";

const UPI_REGEX = new RegExp(
  `[A-Za-z0-9._-]{2,}@(?:${UPI_HANDLES})`,
  "gi"
);

export function detectUpiIds(text: string): CandidateMatch[] {
  const matches: CandidateMatch[] = [];
  UPI_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = UPI_REGEX.exec(text)) !== null) {
    const raw = match[0];
    const start = match.index;
    const end = start + raw.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;
    if ((prevChar && /[A-Za-z0-9_]/.test(prevChar)) || (nextChar && /[A-Za-z0-9_.]/.test(nextChar))) {
      continue;
    }

    matches.push({
      type: "UPI_ID",
      value: raw,
      normalizedValue: raw.toLowerCase(),
      start,
      end,
      confidence: "HIGH",
      validationStatus: "VALID_FORMAT",
    });
  }

  return matches;
}
