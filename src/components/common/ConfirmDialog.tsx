import { AlertTriangle } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";

interface ConfirmDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDestructive?: boolean;
}

/**
 * Accessible alert confirmation dialog guarding destructive user actions.
 */
export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  isDestructive = true,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      description={message}
      role="alertdialog"
      maxWidthClass="max-w-md"
    >
      <div className="flex items-center gap-3 rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB] dark:bg-[#0E0F0D] p-3">
        <div
          className={`rounded-full p-2 shrink-0 ${
            isDestructive
              ? "bg-[#FDF2F2] text-[#991B1B] dark:bg-[#2A1414] dark:text-[#FCA5A5]"
              : "bg-[#EEF2EA] text-[#35442C] dark:bg-[#1D2319] dark:text-[#A7BE96]"
          }`}
        >
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        </div>
        <p className="text-xs text-[#5C5A52] dark:text-[#A3A093] leading-relaxed">
          Please confirm you wish to proceed with this action.
        </p>
      </div>
      <div className="mt-5 flex justify-end gap-2.5">
        <Button variant="outline" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          variant={isDestructive ? "danger" : "primary"}
          onClick={() => {
            onConfirm();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
