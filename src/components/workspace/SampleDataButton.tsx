import { Sparkles } from "lucide-react";
import { Button } from "../common/Button";

export function SampleDataButton({ onLoad }: { onLoad: () => void }) {
  return (
    <Button
      variant="outline"
      size="sm"
      leftIcon={<Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
      onClick={onLoad}
    >
      Load Sample Data
    </Button>
  );
}
