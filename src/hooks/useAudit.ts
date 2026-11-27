import { useCallback, useEffect, useState } from "react";
import type { AuditRecord } from "../schemas/settings.schema";
import {
  clearAllAuditHistory,
  fetchAuditHistory,
  removeAuditRecord,
} from "../services/auditService";

export function useAudit() {
  const [records, setRecords] = useState<AuditRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await fetchAuditHistory();
      setRecords(items);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const deleteOne = useCallback(async (id: string) => {
    await removeAuditRecord(id);
    setRecords((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAll = useCallback(async () => {
    await clearAllAuditHistory();
    setRecords([]);
  }, []);

  return {
    records,
    isLoading,
    refresh,
    deleteOne,
    clearAll,
  };
}
