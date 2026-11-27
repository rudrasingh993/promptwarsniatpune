import { ClipboardPaste, Eraser, FileSpreadsheet, FileText } from "lucide-react";
import { Card } from "../common/Card";
import { Button } from "../common/Button";
import { ErrorState } from "../common/ErrorState";
import { useDocument } from "../../hooks/useDocument";
import { useToast } from "../../context/ToastContext";
import { SAMPLE_PRESETS, type SamplePreset } from "../../data/sampleData";
import { DragDropZone } from "./DragDropZone";
import { FileUploader } from "./FileUploader";
import { SampleDataButton } from "./SampleDataButton";

export function DocumentInput() {
  const {
    documentState,
    setRawText,
    loadUploadedDocument,
    removeUploadedFile,
    loadSampleData,
    loadSamplePreset,
    clearSession,
    lastError,
  } = useDocument();
  const { addToast } = useToast();

  const handlePaste = async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      if (!clipboardText) {
        addToast({
          type: "info",
          title: "Clipboard is empty",
          description: "Copy text to your clipboard first, or paste directly into the editor.",
        });
        return;
      }
      setRawText(clipboardText);
      addToast({
        type: "success",
        title: "Pasted from clipboard",
        description: "PII detection ran locally on the pasted content.",
      });
    } catch {
      addToast({
        type: "warning",
        title: "Clipboard permission unavailable",
        description: "Please press Ctrl+V / Cmd+V inside the text area below.",
      });
    }
  };

  const handleLoadSample = () => {
    loadSampleData();
    addToast({
      type: "success",
      title: "Synthetic demo loaded",
      description:
        "Includes all 7 PII categories, repeated entities, Luhn valid card, and invalid card candidate.",
    });
  };

  const handleLoadPreset = (preset: SamplePreset) => {
    loadSamplePreset(preset.id);
    addToast({
      type: "success",
      title: `Loaded: ${preset.shortLabel}`,
      description: preset.description,
    });
  };

  const charCount = documentState.rawText.length;
  const lineCount = documentState.rawText ? documentState.rawText.split(/\r?\n/).length : 0;

  return (
    <Card padding="md" className="flex flex-col gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">1. Document Input</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Paste raw text or load a .txt / .csv file
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <SampleDataButton onLoad={handleLoadSample} />
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ClipboardPaste className="h-3.5 w-3.5" />}
            onClick={() => void handlePaste()}
          >
            Paste
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!documentState.rawText}
            leftIcon={<Eraser className="h-3.5 w-3.5" />}
            onClick={clearSession}
          >
            Clear
          </Button>
        </div>
      </div>

      {/* Synthetic Domain Sample Presets */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
          Synthetic Sample Presets
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {SAMPLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLoadPreset(preset)}
              title={preset.description}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 hover:text-blue-700 dark:hover:border-blue-600 dark:hover:text-blue-300 transition-colors cursor-pointer"
            >
              {preset.sourceType === "CSV" ? (
                <FileSpreadsheet
                  className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <FileText className="h-3.5 w-3.5 text-blue-600 shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{preset.shortLabel}</span>
            </button>
          ))}
        </div>
      </div>

      <DragDropZone
        onFileLoaded={(loaded) => {
          loadUploadedDocument(loaded);
          addToast({
            type: "success",
            title: `${loaded.sourceType} file loaded locally`,
            description: "Detection completed in your browser.",
          });
        }}
      />

      <FileUploader
        fileName={documentState.fileName}
        fileSizeBytes={documentState.fileSizeBytes}
        sourceType={documentState.sourceType}
        onRemove={removeUploadedFile}
      />

      {lastError && <ErrorState message={lastError} />}

      <div className="flex-1 flex flex-col min-h-[240px]">
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="privacyshield-source-input"
            className="text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Source Document Editor
          </label>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {charCount.toLocaleString()} chars • {lineCount} lines
          </span>
        </div>
        <textarea
          id="privacyshield-source-input"
          value={documentState.rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="Paste raw text, logs, CSV rows, or click 'Load Sample Data' / choose a preset above..."
          spellCheck={false}
          className="flex-1 w-full min-h-[240px] resize-y rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none ps-scroll"
        />
      </div>
    </Card>
  );
}
