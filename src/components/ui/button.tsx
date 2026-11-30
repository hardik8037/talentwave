import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "glass";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-display font-medium select-none transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 active:scale-[0.98]";

    const sizeStyles = {
      sm: "text-xs px-3.5 py-1.5 rounded-sm gap-1.5",
      md: "text-sm px-5 py-2.5 rounded-md gap-2",
      lg: "text-base px-7 py-3.5 rounded-md gap-2.5",
    };

    const variantStyles = {
      primary:
        "bg-cyan text-canvas hover:bg-cyan-hover shadow-[0_0_20px_rgba(12,192,253,0.25)] hover:shadow-[0_0_25px_rgba(12,192,253,0.4)] active:bg-cyan font-semibold",
      secondary:
        "bg-surface text-primary-text border border-border-subtle hover:bg-surface-hover hover:border-border-hover",
      outline:
        "bg-transparent text-primary-text border border-border-subtle hover:border-cyan hover:text-cyan",
      ghost:
        "bg-transparent text-secondary-text hover:text-primary-text hover:bg-white/[0.04]",
      glass:
        "liquid-glass text-primary-text border border-white/[0.12] hover:border-cyan/50 hover:text-cyan hover:shadow-[0_0_24px_rgba(12,192,253,0.20),inset_0_1px_0_0_rgba(255,255,255,0.25)] backdrop-blur-xl active:bg-white/10 relative overflow-hidden",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          baseStyles,
          sizeStyles[size],
          variantStyles[variant],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {isLoading && (
          <span
            className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
        )}
        {!isLoading && leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = "Button";

