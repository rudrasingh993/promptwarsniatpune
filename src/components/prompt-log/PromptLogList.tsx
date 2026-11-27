import { Terminal } from "lucide-react";
import type { PromptLog } from "../../schemas/gemini.schema";
import { EmptyState } from "../common/EmptyState";
import { Skeleton } from "../common/Feedback";
import { PromptLogCard } from "./PromptLogCard";

export function PromptLogList({
  logs,
  isLoading,
}: {
  logs: PromptLog[];
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={<Terminal className="h-6 w-6" />}
        title="No prompt or detection log entries yet"
        description="Local detection scans (aggregate counts only) and metadata-only Gemini rule explanation requests appear here."
      />
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((entry) => (
        <PromptLogCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
