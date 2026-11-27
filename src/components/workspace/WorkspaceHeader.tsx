import { useState } from "react";
import { Link } from "react-router-dom";
import { Settings, Trash2, ShieldCheck } from "lucide-react";
import { Button } from "../common/Button";
import { ConfirmDialog } from "../common/ConfirmDialog";
import { useWorkspace } from "../../context/workspaceStore";
import { useToast } from "../../context/ToastContext";

export function WorkspaceHeader() {
  const { documentState, clearSession, sessionId } = useWorkspace();
  const { addToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const hasContent = Boolean(documentState.rawText);

  const handleConfirmClear = () => {
    clearSession();
    setConfirmOpen(false);
    addToast({
      type: "info",
      title: "Session cleared",
      description: "In-memory document, detections, and pseudonym maps have been cleared.",
    });
  };

  return (
    <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Sanitization Workspace
            </h1>
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              In-Browser Session
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Session ID: <span className="font-mono">{sessionId.slice(0, 8)}</span> • All parsing,
            detection, and exports execute locally.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link to="/settings">
            <Button variant="outline" size="sm" leftIcon={<Settings className="h-3.5 w-3.5" />}>
              Settings
            </Button>
          </Link>
          <Button
            variant="danger"
            size="sm"
            disabled={!hasContent}
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => setConfirmOpen(true)}
          >
            Clear Session
          </Button>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmClear}
        title="Clear current sanitization session?"
        message="This will clear the in-memory source document, sanitized preview, detection matches, and active session pseudonym mappings. Aggregate local audit history is unaffected."
        confirmLabel="Clear Session"
      />
    </div>
  );
}
