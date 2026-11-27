import type {
  DetectedEntity,
  PseudonymMap,
  RedactionResult,
  ReplacementRecord,
} from "../types/entities";
import type { RedactionSettings } from "../../schemas/redaction.schema";
import { applyFullMask } from "./fullMask";
import { applyPartialMask } from "./partialMask";
import {
  clonePseudonymMap,
  createEmptyPseudonymMap,
  getOrCreatePseudonym,
} from "./pseudonymization";

/**
 * Applies offset-safe replacements in a single O(N) linear pass using
 * pre-resolved non-overlapping source spans sorted by ascending offset.
 */
export function applyOffsetReplacements(
  sourceText: string,
  entities: DetectedEntity[],
  settings: RedactionSettings,
  existingPseudonymMap?: PseudonymMap
): RedactionResult {
  const pseudonymMap = existingPseudonymMap
    ? clonePseudonymMap(existingPseudonymMap)
    : createEmptyPseudonymMap();

  if (!sourceText || entities.length === 0) {
    return {
      sanitizedText: sourceText,
      replacementCount: 0,
      replacements: [],
      pseudonymMap,
    };
  }

  const ascending = [...entities].sort((a, b) => a.start - b.start);
  const chunks: string[] = [];
  const replacements: ReplacementRecord[] = [];
  let sourceCursor = 0;
  let sanitizedCursor = 0;

  for (const entity of ascending) {
    // Copy untouched text slice preceding this entity
    if (entity.start > sourceCursor) {
      const untouched = sourceText.slice(sourceCursor, entity.start);
      chunks.push(untouched);
      sanitizedCursor += untouched.length;
    }

    let replacement: string;
    if (settings.mode === "FULL") {
      replacement = applyFullMask(settings.replacementLabel);
    } else if (settings.mode === "PARTIAL") {
      replacement = applyPartialMask(entity, settings);
    } else {
      replacement = getOrCreatePseudonym(entity, pseudonymMap);
    }

    const sanitizedStart = sanitizedCursor;
    const sanitizedEnd = sanitizedStart + replacement.length;

    chunks.push(replacement);
    replacements.push({
      entityId: entity.id,
      type: entity.type,
      originalStart: entity.start,
      originalEnd: entity.end,
      sanitizedStart,
      sanitizedEnd,
      replacement,
    });

    sanitizedCursor = sanitizedEnd;
    sourceCursor = entity.end;
  }

  if (sourceCursor < sourceText.length) {
    chunks.push(sourceText.slice(sourceCursor));
  }

  return {
    sanitizedText: chunks.join(""),
    replacementCount: replacements.length,
    replacements,
    pseudonymMap,
  };
}
