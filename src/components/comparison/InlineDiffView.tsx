import type { Change } from "diff";

interface InlineDiffViewProps {
  originalText: string;
  diffChunks: Change[];
}

/**
 * Renders a word-level inline diff between original and sanitized documents
 * using safe React elements without raw HTML injection.
 */
export function InlineDiffView({ originalText, diffChunks }: InlineDiffViewProps) {
  return (
    <div
      aria-label="Unified inline diff comparison"
      className="h-80 overflow-auto rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB]/60 dark:bg-[#0E0F0D] p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap break-words ps-scroll"
    >
      {!originalText ? (
        <span className="text-[#5C5A52] dark:text-[#A3A093]">
          Load or paste a document to inspect diffs.
        </span>
      ) : diffChunks.length === 0 ? (
        <span className="text-[#5C5A52] dark:text-[#A3A093]">
          Inline diff disabled for very large documents; use Side-by-Side view.
        </span>
      ) : (
        diffChunks.map((part, idx) => {
          if (part.removed) {
            return (
              <del
                key={idx}
                className="rounded bg-[#FDF2F2] px-1 text-[#991B1B] line-through dark:bg-[#2A1414] dark:text-[#FCA5A5]"
              >
                {part.value}
              </del>
            );
          }
          if (part.added) {
            return (
              <ins
                key={idx}
                className="rounded bg-[#EEF2EA] px-1 font-semibold text-[#35442C] no-underline dark:bg-[#1D2319] dark:text-[#A7BE96]"
              >
                {part.value}
              </ins>
            );
          }
          return (
            <span key={idx} className="text-[#5C5A52] dark:text-[#A3A093]">
              {part.value}
            </span>
          );
        })
      )}
    </div>
  );
}
