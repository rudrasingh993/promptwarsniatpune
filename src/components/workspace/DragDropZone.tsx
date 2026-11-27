import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { UploadCloud, FileText } from "lucide-react";
import { MAX_UPLOAD_SIZE_BYTES, MAX_UPLOAD_SIZE_LABEL } from "../../utils/constants";
import { validateAndReadFile, FileValidationError } from "../../services/fileService";
import { ProgressBar } from "../common/Feedback";
import { ErrorState } from "../common/ErrorState";

interface DragDropZoneProps {
  onFileLoaded: (result: {
    content: string;
    fileName: string;
    fileSizeBytes: number;
    sourceType: "TXT" | "CSV";
  }) => void;
}

export function DragDropZone({ onFileLoaded }: DragDropZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setProgress(25);

    try {
      const loaded = await validateAndReadFile(file, MAX_UPLOAD_SIZE_BYTES);
      setProgress(100);
      onFileLoaded(loaded);
      setTimeout(() => setProgress(null), 350);
    } catch (err) {
      setProgress(null);
      setError(
        err instanceof FileValidationError
          ? err.message
          : "Could not read the selected file."
      );
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    void handleFile(file);
  };

  return (
    <div className="space-y-2.5">
      <motion.div
        animate={
          isDragging && !prefersReducedMotion
            ? { scale: 1.015 }
            : { scale: 1 }
        }
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload .txt or .csv file via click or drag and drop"
        className={`rounded-xl border-2 border-dashed px-4 py-5 text-center cursor-pointer transition-colors ${
          isDragging
            ? "border-blue-500 bg-blue-50/70 dark:bg-blue-950/40"
            : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50 hover:border-blue-400 dark:hover:border-blue-600"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".txt,.csv,text/plain,text/csv"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
          className="hidden"
        />

        <div className="flex flex-col items-center">
          <div
            className={`mb-2 rounded-full p-2.5 transition-colors ${
              isDragging
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            {isDragging ? (
              <FileText className="h-5 w-5" aria-hidden="true" />
            ) : (
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {isDragging ? "Drop file to process locally" : "Drag & drop .txt or .csv, or browse"}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Supported: .txt, .csv • Max size: {MAX_UPLOAD_SIZE_LABEL} • Never uploaded
          </p>
        </div>
      </motion.div>

      {progress !== null && (
        <ProgressBar value={progress} label="Reading and validating file locally..." />
      )}

      {error && <ErrorState title="File Rejected" message={error} />}
    </div>
  );
}
