import React from "react";

type BadgeVariant = "neutral" | "info" | "success" | "warning" | "danger";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral:
    "bg-[#EFECE4] text-[#5C5A52] border-[#DDD7C8] dark:bg-[#1E201B] dark:text-[#A3A093] dark:border-[#2B2E26]",
  info: "bg-[#EEF2EA] text-[#35442C] border-[#C9D3BF] dark:bg-[#1D2319] dark:text-[#A7BE96] dark:border-[#333D2C]",
  success:
    "bg-[#EEF2EA] text-[#35442C] border-[#B8C7AA] dark:bg-[#1D2319] dark:text-[#A7BE96] dark:border-[#333D2C]",
  warning:
    "bg-[#FBF5E8] text-[#78350F] border-[#E8D5B0] dark:bg-[#261D10] dark:text-[#FCD34D] dark:border-[#4A381C]",
  danger:
    "bg-[#FDF2F2] text-[#991B1B] border-[#F3C6C6] dark:bg-[#2A1414] dark:text-[#FCA5A5] dark:border-[#4A2020]",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
