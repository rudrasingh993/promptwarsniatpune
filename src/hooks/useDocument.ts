import { useWorkspace } from "../context/workspaceStore";

export function useDocument() {
  const {
    documentState,
    setRawText,
    loadUploadedDocument,
    removeUploadedFile,
    loadSampleData,
    loadSamplePreset,
    clearSession,
    lastError,
  } = useWorkspace();

  return {
    documentState,
    setRawText,
    loadUploadedDocument,
    removeUploadedFile,
    loadSampleData,
    loadSamplePreset,
    clearSession,
    lastError,
  };
}
