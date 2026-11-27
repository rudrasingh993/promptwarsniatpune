import { FileSpreadsheet, FileText, X } from "lucide-react";
import { formatFileSize } from "../../utils/formatters";
import { Badge } from "../common/Badge";

interface FileUploaderProps {
  fileName: string | null;
  fileSizeBytes: number | null;
  sourceType: "TEXT" | "TXT" | "CSV";
  onRemove: () => void;
}

export function FileUploader({
  fileName,
  fileSizeBytes,
  sourceType,
  onRemove,
}: FileUploaderProps) {
  if (!fileName) return null;

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 px-3.5 py-2.5">
      <div className="flex items-center gap-2.5 min-w-0">
        {sourceType === "CSV" ? (
          <FileSpreadsheet className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
        ) : (
          <FileText className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
        )}
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
            {fileName}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <Badge variant="info">{sourceType}</Badge>
            {fileSizeBytes !== null && (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {formatFileSize(fileSizeBytes)}
              </span>
            )}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove uploaded file"
        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-950/60 transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Remove</span>
      </button>
    </div>
  );
}
