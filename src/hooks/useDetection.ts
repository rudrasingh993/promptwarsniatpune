import { useWorkspace } from "../context/workspaceStore";

export function useDetection() {
  const { detection, settings, toggleCategory, runSanitizationNow } = useWorkspace();

  return {
    detection,
    enabledCategories: settings.enabledCategories,
    toggleCategory,
    runSanitizationNow,
  };
}
