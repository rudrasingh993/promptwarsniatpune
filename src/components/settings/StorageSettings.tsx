import { useState } from "react";
import { Trash2, RotateCcw } from "lucide-react";
import { Button } from "../common/Button";
import { Card } from "../common/Card";
import { ConfirmDialog } from "../common/ConfirmDialog";

interface StorageSettingsProps {
  onClearAllLocalData: () => void;
  onResetDefaults: () => void;
}

export function StorageSettings({
  onClearAllLocalData,
  onResetDefaults,
}: StorageSettingsProps) {
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  return (
    <Card padding="md" className="space-y-3">
      <div>
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Local Storage & Session Reset
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Reset configuration defaults or wipe all IndexedDB stores (`privacyshield_local`).
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={onResetDefaults}
        >
          Reset Default Settings
        </Button>

        <Button
          variant="danger"
          size="sm"
          leftIcon={<Trash2 className="h-3.5 w-3.5" />}
          onClick={() => setConfirmClearOpen(true)}
        >
          Clear All Local Data
        </Button>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          onClearAllLocalData();
          setConfirmClearOpen(false);
        }}
        title="Erase all local PrivacyShield data?"
        message="This will wipe your browser IndexedDB audit history, prompt logs, saved settings, and clear the current workspace session."
        confirmLabel="Erase All Local Data"
      />
    </Card>
  );
}
