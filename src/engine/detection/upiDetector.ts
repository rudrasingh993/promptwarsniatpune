import type { CandidateMatch } from "../types/entities";
import { scanRegexWithBoundaries } from "./regexScanner";

const UPI_HANDLES =
  "okicici|oksbi|okaxis|okhdfcbank|ybl|ibl|axl|paytm|upi|apl|pingpay|icici|sbi|hdfcbank|kotak|axisbank|indus|airtel|jio|fbl|federal|bob|barodapay|freecharge|mobikwik|slice|cred";

const UPI_REGEX = new RegExp(`[A-Za-z0-9._-]{2,}@(?:${UPI_HANDLES})`, "gi");

/**
 * Detects UPI Virtual Payment Addresses (VPAs) with recognized PSP handles.
 */
export function detectUpiIds(text: string): CandidateMatch[] {
  return scanRegexWithBoundaries(text, {
    type: "UPI_ID",
    regex: UPI_REGEX,
    prevBoundary: /[A-Za-z0-9_]/,
    nextBoundary: /[A-Za-z0-9_.]/,
    normalize: (raw) => raw.toLowerCase(),
  });
}
