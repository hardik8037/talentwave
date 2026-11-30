import * as React from "react";
import { cn } from "@/lib/utils";

export type LiquidGlassVariant = "subtle" | "standard" | "default" | "interactive" | "premium" | "cyan";

export interface LiquidGlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: LiquidGlassVariant;
  glow?: boolean;
  intensity?: "low" | "medium" | "high";
  specular?: boolean;
  as?: React.ElementType;
}

/**
 * LiquidGlassPanel
 * Reusable surface implementing the approved Talentwave Digital Liquid Glass design language:
 * Translucent graphite background, frosted backdrop blur, directional specular highlights,
 * thin reflective edges, and controlled cyan refraction.
 */
export const LiquidGlassPanel = React.forwardRef<HTMLDivElement, LiquidGlassPanelProps>(
  (
    {
      className,
      variant = "standard",
      glow = false,
      intensity = "medium",
      specular = true,
      as: Component = "div",
      children,
      ...props
    },
    ref
  ) => {
    const variantStyles: Record<LiquidGlassVariant, string> = {
      subtle: "liquid-glass-subtle rounded-xl",
      standard: "liquid-glass rounded-2xl",
      default: "liquid-glass rounded-2xl",
      interactive: "liquid-glass-interactive rounded-2xl cursor-pointer",
      premium: "liquid-glass-premium rounded-3xl",
      cyan: "liquid-glass-cyan rounded-2xl",
    };

    const glowStyles = glow
      ? {
          low: "before:absolute before:-inset-px before:rounded-[inherit] before:bg-radial-[ellipse_at_top] before:from-cyan/8 before:via-transparent before:to-transparent before:pointer-events-none before:-z-10",
          medium: "before:absolute before:-inset-px before:rounded-[inherit] before:bg-radial-[ellipse_at_top] before:from-cyan/16 before:via-transparent before:to-transparent before:pointer-events-none before:-z-10",
          high: "before:absolute before:-inset-px before:rounded-[inherit] before:bg-radial-[ellipse_at_top] before:from-cyan/25 before:via-cyan/5 before:to-transparent before:pointer-events-none before:-z-10",
        }[intensity]
      : "";

    return (
      <Component
        ref={ref}
        className={cn("relative overflow-hidden", variantStyles[variant], glowStyles, className)}
        {...props}
      >
        {/* Specular Sheen (Overhead studio light reflection along top edge) */}
        {specular && (
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        )}
        {children}
      </Component>
    );
  }
);
LiquidGlassPanel.displayName = "LiquidGlassPanel";

/**
 * LiquidGlassButton
 * Dedicated interactive liquid glass button with tactile hover states and specular highlight.
 */
export interface LiquidGlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "subtle" | "standard" | "premium" | "cyan";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const LiquidGlassButton = React.forwardRef<HTMLButtonElement, LiquidGlassButtonProps>(
  (
    {
      className,
      variant = "standard",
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
      "relative inline-flex items-center justify-center font-display font-medium select-none overflow-hidden transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2 active:scale-[0.98]";

    const sizeStyles = {
      sm: "text-xs px-3.5 py-1.5 rounded-lg gap-1.5",
      md: "text-sm px-5 py-2.5 rounded-xl gap-2",
      lg: "text-base px-7 py-3.5 rounded-xl gap-2.5",
    };

    const variantStyles = {
      subtle:
        "liquid-glass-subtle text-primary-text hover:text-white hover:border-white/20 active:bg-white/10",
      standard:
        "liquid-glass text-primary-text hover:text-cyan hover:border-cyan/50 hover:shadow-[0_0_24px_rgba(12,192,253,0.18)] active:bg-white/10",
      premium:
        "liquid-glass-premium text-primary-text hover:text-white hover:border-cyan/60 hover:shadow-[0_0_32px_rgba(12,192,253,0.25)]",
      cyan:
        "liquid-glass-cyan text-cyan hover:text-white hover:border-cyan hover:shadow-[0_0_24px_rgba(12,192,253,0.3)]",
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
        {/* Specular sheen on top edge */}
        <span
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        {isLoading && (
          <span
            className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
            aria-hidden="true"
          />
        )}
        {!isLoading && leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span className="relative z-10">{children}</span>
        {!isLoading && rightIcon && <span className="inline-flex shrink-0 relative z-10">{rightIcon}</span>}
      </button>
    );
  }
);
LiquidGlassButton.displayName = "LiquidGlassButton";

/**
 * LiquidGlassBadge
 * Frosted glass pill badge with subtle cyan or neutral edge lighting.
 */
export const LiquidGlassBadge: React.FC<{
  children: React.ReactNode;
  variant?: "cyan" | "neutral";
  size?: "sm" | "md";
  className?: string;
}> = ({ children, variant = "cyan", size = "sm", className }) => {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-mono font-medium backdrop-blur-md select-none",
        size === "sm"
          ? "px-2.5 py-0.5 text-[10px] tracking-wider uppercase"
          : "px-3.5 py-1 text-xs tracking-wider uppercase",
        variant === "cyan"
          ? "bg-[#0CC0FD]/8 border border-[#0CC0FD]/30 text-[#0CC0FD] shadow-[0_0_12px_rgba(12,192,253,0.15)]"
          : "bg-white/5 border border-white/10 text-secondary-text shadow-[0_4px_16px_rgba(0,0,0,0.4)]",
        className
      )}
    >
      {children}
    </span>
  );
};

/**
 * LiquidGlassInput
 * Accessible form input styled with dark translucent liquid glass.
 */
export interface LiquidGlassInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
}

export const LiquidGlassInput = React.forwardRef<HTMLInputElement, LiquidGlassInputProps>(
  ({ className, leftIcon, ...props }, ref) => {
    return (
      <div className="relative w-full">
        {leftIcon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-tertiary-text pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full liquid-glass-subtle text-primary-text placeholder:text-tertiary-text font-body text-sm px-4 py-3 rounded-xl transition-all duration-200 outline-none",
            "focus:border-cyan/50 focus:shadow-[0_0_20px_rgba(12,192,253,0.15),inset_0_1px_0_0_rgba(255,255,255,0.18)] focus:bg-[#151D26]/70",
            leftIcon && "pl-10",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
LiquidGlassInput.displayName = "LiquidGlassInput";
