import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LoadingIndicator } from "../components/common/Feedback";

const LandingPage = lazy(() =>
  import("../pages/LandingPage").then((m) => ({ default: m.LandingPage }))
);
const WorkspacePage = lazy(() =>
  import("../pages/WorkspacePage").then((m) => ({ default: m.WorkspacePage }))
);
const HowItWorksPage = lazy(() =>
  import("../pages/HowItWorksPage").then((m) => ({ default: m.HowItWorksPage }))
);
const SecurityPage = lazy(() =>
  import("../pages/SecurityPage").then((m) => ({ default: m.SecurityPage }))
);
const HistoryPage = lazy(() =>
  import("../pages/HistoryPage").then((m) => ({ default: m.HistoryPage }))
);
const PromptLogPage = lazy(() =>
  import("../pages/PromptLogPage").then((m) => ({ default: m.PromptLogPage }))
);
const SettingsPage = lazy(() =>
  import("../pages/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--ps-bg)]">
      <LoadingIndicator label="Loading PrivacyShield module..." />
    </div>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/security" element={<SecurityPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/prompt-log" element={<PromptLogPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
