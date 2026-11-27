export function applyFullMask(replacementLabel: string): string {
  const sanitizedLabel = replacementLabel.trim();
  return sanitizedLabel.length > 0 ? sanitizedLabel : "[REDACTED]";
}
