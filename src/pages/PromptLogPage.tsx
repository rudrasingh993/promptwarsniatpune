import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import type { PromptLog } from "../schemas/gemini.schema";
import { clearAllPromptLogs, fetchPromptLogs } from "../services/promptLogService";
import { useToast } from "../context/ToastContext";
import { AppLayout } from "../components/layout/AppLayout";
import { Button } from "../components/common/Button";
import { ConfirmDialog } from "../components/common/ConfirmDialog";
import { GeminiStatus } from "../components/prompt-log/GeminiStatus";
import { GoogleCloudStatusCard } from "../components/prompt-log/GoogleCloudStatusCard";
import { RuleExplanation } from "../components/prompt-log/RuleExplanation";
import { PromptLogList } from "../components/prompt-log/PromptLogList";

export function PromptLogPage() {
  const [logs, setLogs] = useState<PromptLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmClear, setConfirmClear] = useState(false);
  const { addToast } = useToast();

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await fetchPromptLogs();
      setLogs(items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLogs();
  }, [loadLogs]);

  const handleClear = async () => {
    await clearAllPromptLogs();
    setLogs([]);
    setConfirmClear(false);
    addToast({
      type: "info",
      title: "Prompt history cleared",
      description: "All locally stored prompt and detection log entries have been erased.",
    });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Prompt Log & Rule Assistant
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Separates local deterministic detection events from optional metadata-only Gemini rule
              requests. Zero documents, PII values, or API keys are stored.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => void loadLogs()}>
              Refresh
            </Button>
            <Button
              variant="danger"
              size="sm"
              disabled={logs.length === 0}
              leftIcon={<Trash2 className="h-3.5 w-3.5" />}
              onClick={() => setConfirmClear(true)}
            >
              Clear Prompt History
            </Button>
          </div>
        </div>

        <GeminiStatus />

        <GoogleCloudStatusCard />

        <RuleExplanation />

        <div className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recorded Event & Prompt History ({logs.length})
          </h2>
          <PromptLogList logs={logs} isLoading={isLoading} />
        </div>

        <ConfirmDialog
          open={confirmClear}
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => void handleClear()}
          title="Clear local prompt history?"
          message="This removes all locally logged Gemini rule queries and local detection scan summaries from IndexedDB."
          confirmLabel="Clear Prompt History"
        />
      </div>
    </AppLayout>
  );
}
