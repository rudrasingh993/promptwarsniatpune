import React from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger" | "success";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#4A5D3F] hover:bg-[#3A4A31] text-white shadow-xs border border-transparent dark:bg-[#5E7450] dark:hover:bg-[#4A5D3F]",
  secondary:
    "bg-[#141413] hover:bg-[#272724] text-[#F5F2EB] dark:bg-[#F4F1EA] dark:hover:bg-[#E5E0D5] dark:text-[#141413] border border-transparent shadow-xs",
  outline:
    "bg-white hover:bg-[#EFECE4] text-[#141413] border border-[#DDD7C8] dark:bg-[#161714] dark:hover:bg-[#1E201B] dark:text-[#F4F1EA] dark:border-[#2B2E26]",
  ghost:
    "bg-transparent hover:bg-[#EFECE4] text-[#5C5A52] hover:text-[#141413] dark:hover:bg-[#1E201B] dark:text-[#A3A093] dark:hover:text-[#F4F1EA] border border-transparent",
  danger:
    "bg-[#991B1B] hover:bg-[#7F1D1D] text-white shadow-xs border border-transparent",
  success:
    "bg-[#3F6212] hover:bg-[#365314] text-white shadow-xs border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-11 px-6 text-sm gap-2.5 rounded-xl",
};

export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  rightIcon,
  className = "",
  disabled,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDisabled = disabled || isLoading;

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      whileTap={
        isDisabled || prefersReducedMotion ? undefined : { scale: 0.98, y: 0.5 }
      }
      whileHover={
        isDisabled || prefersReducedMotion ? undefined : { y: -1 }
      }
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-flex items-center justify-center font-medium tracking-tight transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A5D3F] disabled:opacity-50 disabled:pointer-events-none cursor-pointer select-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
    </motion.button>
  );
}
