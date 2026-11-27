import { ShieldCheck } from "lucide-react";
import { MAX_UPLOAD_SIZE_LABEL } from "../../utils/constants";
import { Card } from "../common/Card";
import { Switch } from "../common/Switch";

interface PrivacySettingsProps {
  retainLocalHistory: boolean;
  syncAuditToGoogleCloud: boolean;
  onToggleRetainHistory: (val: boolean) => void;
  onToggleCloudSync: (val: boolean) => void;
}

export function PrivacySettings({
  retainLocalHistory,
  syncAuditToGoogleCloud,
  onToggleRetainHistory,
  onToggleCloudSync,
}: PrivacySettingsProps) {
  return (
    <Card padding="md" className="space-y-4">
      <div className="flex items-center gap-2">
        <ShieldCheck
          className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Privacy &amp; Persistence Controls
        </h3>
      </div>

      <Switch
        id="settings-retain-history"
        checked={retainLocalHistory}
        onChange={onToggleRetainHistory}
        label="Retain local aggregate audit & prompt history"
        description="Stores only aggregate entity counts and generic prompt metadata in browser IndexedDB. Original documents and detected values are never saved."
      />

      <Switch
        id="settings-sync-google-cloud"
        checked={syncAuditToGoogleCloud}
        disabled={!retainLocalHistory}
        onChange={onToggleCloudSync}
        label="Sync aggregate audit counts to Google Cloud Firestore (Optional)"
        description="Opt-in synchronization via /api/cloud/audit-sync. Strictly rejects any document text, filenames, or raw PII values."
      />

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs text-slate-700 dark:text-slate-300 space-y-1">
        <p>
          <strong>Maximum Upload Limit:</strong> {MAX_UPLOAD_SIZE_LABEL} (.txt, .csv)
        </p>
        <p>
          <strong>Original Document Persistence:</strong> Permanently Disabled (in-memory only)
        </p>
        <p>
          <strong>Third-Party Analytics:</strong> None
        </p>
      </div>
    </Card>
  );
}
