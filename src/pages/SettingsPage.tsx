import { AppLayout } from "../components/layout/AppLayout";
import { useWorkspace } from "../context/workspaceStore";
import { useToast } from "../context/ToastContext";
import { clearAllLocalApplicationData } from "../services/localStorageService";
import { ThemeSelector } from "../components/settings/ThemeSelector";
import { DetectionSettings } from "../components/settings/DetectionSettings";
import { RedactionSettings } from "../components/settings/RedactionSettings";
import { PrivacySettings } from "../components/settings/PrivacySettings";
import { StorageSettings } from "../components/settings/StorageSettings";
import { GoogleCloudStatusCard } from "../components/prompt-log/GoogleCloudStatusCard";

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    toggleCategory,
    resetAllSettingsToDefaults,
    clearSession,
  } = useWorkspace();
  const { addToast } = useToast();

  const handleClearAllLocal = async () => {
    await clearAllLocalApplicationData();
    clearSession();
    resetAllSettingsToDefaults();
    addToast({
      type: "success",
      title: "All local data cleared",
      description: "IndexedDB history, prompt logs, and workspace session were reset.",
    });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Application Settings & Privacy Controls
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            All configuration changes are validated with Zod and reflected immediately across the
            workspace.
          </p>
        </div>

        <ThemeSelector />

        <RedactionSettings settings={settings} onUpdate={updateSettings} />

        <DetectionSettings
          enabledCategories={settings.enabledCategories}
          scanCsvHeaders={settings.scanCsvHeaders}
          onToggleCategory={toggleCategory}
          onToggleCsvHeaders={(val) => updateSettings({ scanCsvHeaders: val })}
        />

        <PrivacySettings
          retainLocalHistory={settings.retainLocalHistory}
          syncAuditToGoogleCloud={settings.syncAuditToGoogleCloud}
          onToggleRetainHistory={(val) => updateSettings({ retainLocalHistory: val })}
          onToggleCloudSync={(val) => updateSettings({ syncAuditToGoogleCloud: val })}
        />

        <GoogleCloudStatusCard />

        <StorageSettings
          onResetDefaults={() => {
            resetAllSettingsToDefaults();
            addToast({
              type: "info",
              title: "Default settings restored",
            });
          }}
          onClearAllLocalData={() => void handleClearAllLocal()}
        />
      </div>
    </AppLayout>
  );
}
