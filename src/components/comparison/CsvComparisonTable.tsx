import type { ParsedCsvData } from "../../types/application";

interface CsvComparisonTableProps {
  originalCsv: ParsedCsvData;
  sanitizedCsv: ParsedCsvData;
}

/**
 * Renders a structured row-and-column comparison for CSV documents,
 * preserving headers, quoted fields, and empty cells while highlighting changes.
 */
export function CsvComparisonTable({ originalCsv, sanitizedCsv }: CsvComparisonTableProps) {
  const displayRows = sanitizedCsv.rows.slice(0, 200);

  return (
    <div
      aria-label="Structured CSV row and column comparison"
      className="h-80 overflow-auto rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#0E0F0D] ps-scroll"
    >
      <table className="w-full text-left border-collapse text-xs font-mono">
        <thead className="sticky top-0 bg-[#EFECE4] dark:bg-[#1E201B] border-b border-[#DDD7C8] dark:border-[#2B2E26]">
          <tr>
            <th scope="col" className="px-3 py-2 text-[#5C5A52] dark:text-[#A3A093] font-semibold">
              #
            </th>
            {sanitizedCsv.headers.map((header, cIdx) => {
              const origHeader = originalCsv.headers[cIdx] ?? "";
              const changed = origHeader !== header;
              return (
                <th
                  key={cIdx}
                  scope="col"
                  className={`px-3 py-2 font-semibold ${
                    changed
                      ? "bg-[#EEF2EA] text-[#35442C] dark:bg-[#1D2319] dark:text-[#A7BE96]"
                      : "text-[#141413] dark:text-[#F4F1EA]"
                  }`}
                >
                  {header || `Column ${cIdx + 1}`}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#DDD7C8] dark:divide-[#2B2E26]">
          {displayRows.map((row, rIdx) => (
            <tr key={rIdx} className="hover:bg-[#F5F2EB]/60 dark:hover:bg-[#161714]">
              <td className="px-3 py-2 text-[#5C5A52] dark:text-[#A3A093]">{rIdx + 1}</td>
              {row.map((cell, cIdx) => {
                const origCell = originalCsv.rows[rIdx]?.[cIdx] ?? "";
                const changed = origCell !== cell;
                return (
                  <td
                    key={cIdx}
                    className={`px-3 py-2 align-top ${
                      changed
                        ? "bg-[#EEF2EA]/75 dark:bg-[#1D2319]/60"
                        : "text-[#141413] dark:text-[#F4F1EA]"
                    }`}
                  >
                    {changed ? (
                      <div className="space-y-0.5">
                        <div className="text-[11px] text-[#991B1B] dark:text-[#FCA5A5] line-through">
                          {origCell}
                        </div>
                        <div className="font-semibold text-[#35442C] dark:text-[#A7BE96]">
                          {cell}
                        </div>
                      </div>
                    ) : (
                      cell || <span className="text-[#5C5A52] italic">empty</span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {sanitizedCsv.rows.length > 200 && (
        <p className="px-3 py-2 text-[11px] font-sans text-[#5C5A52] dark:text-[#A3A093] border-t border-[#DDD7C8] dark:border-[#2B2E26]">
          Showing first 200 of {sanitizedCsv.rows.length} rows in preview. Full CSV is exported on
          download.
        </p>
      )}
    </div>
  );
}
