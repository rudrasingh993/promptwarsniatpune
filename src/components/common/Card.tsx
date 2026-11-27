import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
}

const PADDING_CLASSES = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

export function Card({
  padding = "md",
  interactive = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] shadow-[0_1px_2px_rgba(20,20,19,0.04)] ${
        interactive
          ? "transition-all duration-200 hover:border-[#4A5D3F] dark:hover:border-[#7C966B] hover:shadow-md"
          : ""
      } ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
