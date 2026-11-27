import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { useAudit } from "../hooks/useAudit";
import { useToast } from "../context/ToastContext";
import { AuditHistoryList } from "../components/history/AuditHistoryList";
import { HistoryFilters } from "../components/history/HistoryFilters";
import { ClearHistoryButton } from "../components/history/ClearHistoryButton";

export function HistoryPage() {
  const { records, isLoading, deleteOne, clearAll } = useAudit();
  const { addToast } = useToast();
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [modeFilter, setModeFilter] = useState("ALL");

  const filtered = useMemo(() => {
    return records.filter((rec) => {
      if (sourceFilter !== "ALL" && rec.sourceType !== sourceFilter) return false;
      if (modeFilter !== "ALL" && rec.redactionMode !== modeFilter) return false;
      return true;
    });
  }, [records, sourceFilter, modeFilter]);

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Local Audit History
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                Stores aggregate metadata only in IndexedDB. Original documents, filenames, and raw
                PII are never stored.
              </span>
            </p>
          </div>

          <ClearHistoryButton
            disabled={records.length === 0}
            onClearAll={() => {
              void clearAll().then(() => {
                addToast({
                  type: "info",
                  title: "Audit history cleared",
                  description: "All local aggregate audit records were removed.",
                });
              });
            }}
          />
        </div>

        <HistoryFilters
          sourceFilter={sourceFilter}
          modeFilter={modeFilter}
          onSourceChange={setSourceFilter}
          onModeChange={setModeFilter}
        />

        <AuditHistoryList
          records={filtered}
          isLoading={isLoading}
          onDelete={(id) => {
            void deleteOne(id).then(() => {
              addToast({
                type: "info",
                title: "Audit record deleted",
              });
            });
          }}
        />
      </div>
    </AppLayout>
  );
}
