import { History } from "lucide-react";
import type { AuditRecord } from "../../schemas/settings.schema";
import { EmptyState } from "../common/EmptyState";
import { Skeleton } from "../common/Feedback";
import { AuditHistoryCard } from "./AuditHistoryCard";

interface AuditHistoryListProps {
  records: AuditRecord[];
  isLoading: boolean;
  onDelete: (id: string) => void;
}

export function AuditHistoryList({
  records,
  isLoading,
  onDelete,
}: AuditHistoryListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-28 w-full rounded-xl" />
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <EmptyState
        icon={<History className="h-6 w-6" />}
        title="No local audit summaries yet"
        description="Aggregate sanitization summaries are recorded in IndexedDB when you export a sanitized file (never original documents or PII values)."
      />
    );
  }

  return (
    <div className="space-y-3">
      {records.map((record) => (
        <AuditHistoryCard key={record.id} record={record} onDelete={onDelete} />
      ))}
    </div>
  );
}
