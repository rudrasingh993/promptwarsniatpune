import { useEffect, useState } from "react";
import { Cloud, Sparkles, Database, Server, CheckCircle2, ShieldCheck } from "lucide-react";
import {
  fetchGoogleCloudStatus,
  type GoogleCloudStatus,
} from "../../services/googleCloudService";
import { Card } from "../common/Card";
import { Badge } from "../common/Badge";

export function GoogleCloudStatusCard() {
  const [status, setStatus] = useState<GoogleCloudStatus>({
    checked: false,
    geminiGenAI: false,
    cloudFirestore: false,
    cloudRunReady: true,
    region: null,
  });

  useEffect(() => {
    let active = true;
    void fetchGoogleCloudStatus().then((res) => {
      if (active) setStatus(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <Card padding="md" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cloud className="h-4.5 w-4.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Google Cloud Services Integration
          </h3>
        </div>
        <Badge variant="info">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          Metadata-Only Architecture
        </Badge>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300">
        All document parsing and PII sanitization execute locally in your browser. Google Cloud
        services operate strictly on non-PII rule metadata and optional aggregate audit statistics.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
          <div className="flex items-center justify-between gap-1">
            <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
              Google Gemini
            </span>
            <Badge variant={status.geminiGenAI ? "success" : "neutral"}>
              {status.geminiGenAI ? "Active" : "Fallback"}
            </Badge>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            @google/genai educational rule explanations (metadata only).
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
          <div className="flex items-center justify-between gap-1">
            <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Cloud Firestore
            </span>
            <Badge variant={status.cloudFirestore ? "success" : "neutral"}>
              {status.cloudFirestore ? "Connected" : "Local IDB"}
            </Badge>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            Optional @google-cloud/firestore sync for aggregate audit counts only.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
          <div className="flex items-center justify-between gap-1">
            <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Server className="h-3.5 w-3.5 text-purple-600" aria-hidden="true" />
              Google Cloud Run
            </span>
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              Ready
            </Badge>
          </div>
          <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
            Containerized via Dockerfile &amp; Cloud Build ({status.region ?? "asia-south1"}).
          </p>
        </div>
      </div>
    </Card>
  );
}
