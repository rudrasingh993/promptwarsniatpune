import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./providers/ThemeProvider";
import { ToastProvider } from "./providers/ToastProvider";
import { WorkspaceProvider } from "../context/WorkspaceContext";
import { AppRouter } from "./AppRouter";

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <WorkspaceProvider>
            <AppRouter />
          </WorkspaceProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
