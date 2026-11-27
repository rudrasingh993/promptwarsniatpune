import { useWorkspace } from "../context/workspaceStore";

export function useRedaction() {
  const {
    redaction,
    sanitizedCsvData,
    settings,
    setRedactionMode,
    updateSettings,
    reuseSessionPseudonyms,
    setReuseSessionPseudonyms,
    resetPseudonymMappings,
    runSanitizationNow,
  } = useWorkspace();

  return {
    redaction,
    sanitizedCsvData,
    settings,
    setRedactionMode,
    updateSettings,
    reuseSessionPseudonyms,
    setReuseSessionPseudonyms,
    resetPseudonymMappings,
    runSanitizationNow,
  };
}
