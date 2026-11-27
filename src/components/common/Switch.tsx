import { motion, useReducedMotion } from "framer-motion";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  id?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  id,
}: SwitchProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">
        <label
          htmlFor={id}
          className="text-sm font-medium text-[#141413] dark:text-[#F4F1EA] cursor-pointer"
        >
          {label}
        </label>
        {description && (
          <p className="text-xs text-[#5C5A52] dark:text-[#A3A093] mt-0.5">{description}</p>
        )}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A5D3F] disabled:opacity-50 ${
          checked ? "bg-[#4A5D3F] dark:bg-[#7C966B]" : "bg-[#D4CEC0] dark:bg-[#2B2E26]"
        }`}
      >
        <motion.span
          layout
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 500, damping: 28 }
          }
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
