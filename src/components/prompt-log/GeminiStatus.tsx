import { useEffect, useState } from "react";
import { Cpu, CheckCircle2, CloudOff } from "lucide-react";
import { checkGeminiAvailability } from "../../services/geminiService";
import { Badge } from "../common/Badge";

export function GeminiStatus() {
  const [status, setStatus] = useState<{
    checked: boolean;
    available: boolean;
    model: string | null;
  }>({ checked: false, available: false, model: null });

  useEffect(() => {
    let active = true;
    void checkGeminiAvailability().then((res) => {
      if (active) {
        setStatus({ checked: true, available: res.available, model: res.model });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-slate-100 dark:bg-slate-800 p-2 text-slate-700 dark:text-slate-300">
          <Cpu className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Optional Gemini Rule Assistant
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {!status.checked
              ? "Checking server endpoint status..."
              : status.available
                ? `Configured server-side (${status.model}). Receives generic metadata only.`
                : "Not configured or offline. Bundled local rule explanations remain active."}
          </p>
        </div>
      </div>

      {status.checked && (
        <Badge variant={status.available ? "success" : "neutral"}>
          {status.available ? (
            <>
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Server Available
            </>
          ) : (
            <>
              <CloudOff className="h-3 w-3" aria-hidden="true" />
              Local Fallback Active
            </>
          )}
        </Badge>
      )}
    </div>
  );
}
