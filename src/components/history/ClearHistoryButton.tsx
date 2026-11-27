import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "../common/Button";
import { ConfirmDialog } from "../common/ConfirmDialog";

export function ClearHistoryButton({
  disabled,
  onClearAll,
}: {
  disabled: boolean;
  onClearAll: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="danger"
        size="sm"
        disabled={disabled}
        leftIcon={<Trash2 className="h-3.5 w-3.5" />}
        onClick={() => setOpen(true)}
      >
        Clear All History
      </Button>

      <ConfirmDialog
        open={open}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          onClearAll();
          setOpen(false);
        }}
        title="Delete all local audit history?"
        message="This permanently removes all aggregate audit summaries stored in your browser's IndexedDB."
        confirmLabel="Clear History"
      />
    </>
  );
}
