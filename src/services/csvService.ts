import Papa from "papaparse";
import type {
  DetectedEntity,
  DetectionResult,
  DetectionStats,
  EntityType,
  PseudonymMap,
  RedactionResult,
} from "../engine/types/entities";
import type { RedactionSettings } from "../schemas/redaction.schema";
import type { ParsedCsvData } from "../types/application";
import { detectPII } from "../engine/detection";
import { applyOffsetReplacements, createEmptyPseudonymMap } from "../engine/redaction";
import { createEmptyCategoryCounts } from "../utils/helpers";

export class CsvProcessingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CsvProcessingError";
  }
}

/**
 * Neutralizes dangerous spreadsheet formula prefixes (=, @, tab, CR) and
 * non-numeric +/- formula expressions to prevent CSV formula injection on export.
 */
export function sanitizeCsvFormulaCell(value: string): string {
  if (!value) return value;
  const firstChar = value[0];
  if (firstChar === "=" || firstChar === "@" || firstChar === "\t" || firstChar === "\r") {
    return `'${value}`;
  }
  if ((firstChar === "+" || firstChar === "-") && !/^[+-]\d+(\.\d+)?$/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function parseCsvContent(rawCsv: string): ParsedCsvData {
  const result = Papa.parse<string[]>(rawCsv, {
    header: false,
    skipEmptyLines: false,
  });

  if (result.errors && result.errors.length > 0) {
    const fatalError = result.errors.find(
      (err) => err.type === "Quotes" || err.type === "Delimiter"
    );
    if (fatalError && result.data.length === 0) {
      throw new CsvProcessingError(`Malformed CSV: ${fatalError.message}`);
    }
  }

  const allRows = result.data.map((row) => row.map((cell) => (cell ?? "").toString()));

  // Remove a single trailing empty line artifact caused by trailing newline
  if (
    allRows.length > 1 &&
    allRows[allRows.length - 1].length === 1 &&
    allRows[allRows.length - 1][0] === ""
  ) {
    allRows.pop();
  }

  if (allRows.length === 0) {
    throw new CsvProcessingError("CSV file contains no rows.");
  }

  const headers = allRows[0] ?? [];
  const rows = allRows.slice(1);
  const delimiter = result.meta?.delimiter || ",";

  return {
    headers,
    rows,
    hasHeaders: true,
    delimiter,
  };
}

export function serializeCsvData(
  csvData: ParsedCsvData,
  protectFormulas: boolean = false
): string {
  const allRows = [csvData.headers, ...csvData.rows];
  const preparedRows = protectFormulas
    ? allRows.map((row) => row.map((cell) => sanitizeCsvFormulaCell(cell)))
    : allRows;

  return Papa.unparse(preparedRows, {
    delimiter: csvData.delimiter || ",",
    newline: "\n",
  });
}

export interface CsvSanitizationBundle {
  detection: DetectionResult;
  redaction: RedactionResult;
  sanitizedCsvData: ParsedCsvData;
}

/**
 * Processes a ParsedCsvData structure cell-by-cell so row/column boundaries,
 * quoted values, commas, empty cells, and embedded newlines stay completely intact.
 */
export function processCsvDocument(
  csvData: ParsedCsvData,
  settings: RedactionSettings,
  existingPseudonymMap?: PseudonymMap
): CsvSanitizationBundle {
  const startTime = performance.now();

  let workingPseudonymMap = existingPseudonymMap
    ? existingPseudonymMap
    : createEmptyPseudonymMap();

  const allEntities: DetectedEntity[] = [];
  const countsByCategory = createEmptyCategoryCounts();
  const uniqueSets: Record<EntityType, Set<string>> = {
    EMAIL: new Set(),
    PHONE: new Set(),
    IPV4: new Set(),
    IPV6: new Set(),
    PAN: new Set(),
    AADHAAR: new Set(),
    CREDIT_CARD: new Set(),
    GSTIN: new Set(),
    PASSPORT: new Set(),
    IFSC: new Set(),
    UPI_ID: new Set(),
    MAC_ADDRESS: new Set(),
    IMEI: new Set(),
    API_KEY: new Set(),
  };

  let rejectedCreditCardCandidates = 0;
  let totalReplacementCount = 0;

  const sanitizeCell = (cellValue: string, rowLabel: string, colIndex: number): string => {
    if (!cellValue) return cellValue;
    const cellDetection = detectPII(cellValue, settings.enabledCategories);
    rejectedCreditCardCandidates += cellDetection.stats.rejectedCreditCardCandidates;

    if (cellDetection.entities.length === 0) {
      return cellValue;
    }

    const cellRedaction = applyOffsetReplacements(
      cellValue,
      cellDetection.entities,
      settings,
      workingPseudonymMap
    );
    workingPseudonymMap = cellRedaction.pseudonymMap;
    totalReplacementCount += cellRedaction.replacementCount;

    for (const entity of cellDetection.entities) {
      countsByCategory[entity.type] += 1;
      uniqueSets[entity.type].add(entity.normalizedValue);
      allEntities.push({
        ...entity,
        id: `${rowLabel}_c${colIndex}_${entity.id}`,
        occurrence: countsByCategory[entity.type],
      });
    }

    return cellRedaction.sanitizedText;
  };

  const sanitizedHeaders = settings.scanCsvHeaders
    ? csvData.headers.map((cell, cIdx) => sanitizeCell(cell, "hdr", cIdx))
    : [...csvData.headers];

  const sanitizedRows = csvData.rows.map((row, rIdx) =>
    row.map((cell, cIdx) => sanitizeCell(cell, `r${rIdx}`, cIdx))
  );

  const sanitizedCsvData: ParsedCsvData = {
    headers: sanitizedHeaders,
    rows: sanitizedRows,
    hasHeaders: csvData.hasHeaders,
    delimiter: csvData.delimiter,
  };

  const uniqueByCategory = createEmptyCategoryCounts();
  let uniqueEntities = 0;
  (Object.keys(uniqueSets) as EntityType[]).forEach((cat) => {
    uniqueByCategory[cat] = uniqueSets[cat].size;
    uniqueEntities += uniqueSets[cat].size;
  });

  const stats: DetectionStats = {
    totalOccurrences: allEntities.length,
    uniqueEntities,
    countsByCategory,
    uniqueByCategory,
    rejectedCreditCardCandidates,
  };

  const serializedSanitized = serializeCsvData(sanitizedCsvData, true);

  return {
    detection: {
      entities: allEntities,
      stats,
      durationMs: Math.max(0, performance.now() - startTime),
    },
    redaction: {
      sanitizedText: serializedSanitized,
      replacementCount: totalReplacementCount,
      replacements: [],
      pseudonymMap: workingPseudonymMap,
    },
    sanitizedCsvData,
  };
}
