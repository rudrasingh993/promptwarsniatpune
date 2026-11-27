import React, { useId, useState } from "react";

interface TooltipProps {
  content: string;
  children: React.ReactNode;
}

/**
 * Accessible hover/focus tooltip linking its trigger via aria-describedby.
 */
export function Tooltip({ content, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className="relative inline-flex items-center"
      aria-describedby={visible ? tooltipId : undefined}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#141413] px-2.5 py-1.5 text-xs font-medium text-[#F5F2EB] shadow-lg dark:bg-[#2B2E26]"
        >
          {content}
        </span>
      )}
    </span>
  );
}
