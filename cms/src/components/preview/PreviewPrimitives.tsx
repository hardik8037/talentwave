import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { resolvePreviewSiteHref } from "@/lib/preview/mappers";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type LiquidGlassVariant =
  | "subtle"
  | "standard"
  | "default"
  | "interactive"
  | "premium"
  | "cyan";

export interface LiquidGlassPanelProps
  extends React.HTMLAttributes<HTMLDivElement> {
  variant?: LiquidGlassVariant;
  glow?: boolean;
  intensity?: "low" | "medium" | "high";
  specular?: boolean;
  as?: React.ElementType;
}

export const LiquidGlassPanel = React.forwardRef<
  HTMLDivElement,
  LiquidGlassPanelProps
>(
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
    ref,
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
          medium:
            "before:absolute before:-inset-px before:rounded-[inherit] before:bg-radial-[ellipse_at_top] before:from-cyan/16 before:via-transparent before:to-transparent before:pointer-events-none before:-z-10",
          high: "before:absolute before:-inset-px before:rounded-[inherit] before:bg-radial-[ellipse_at_top] before:from-cyan/25 before:via-cyan/5 before:to-transparent before:pointer-events-none before:-z-10",
        }[intensity]
      : "";

    return (
      <Component
        ref={ref}
        className={cn(
          "relative overflow-hidden",
          variantStyles[variant],
          glowStyles,
          className,
        )}
        {...props}
      >
        {specular && (
          <div
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        )}
        {children}
      </Component>
    );
  },
);
LiquidGlassPanel.displayName = "LiquidGlassPanel";

export interface LiquidGlassBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "cyan" | "subtle";
  size?: "sm" | "md";
}

export const LiquidGlassBadge: React.FC<LiquidGlassBadgeProps> = ({
  className,
  variant = "cyan",
  size = "md",
  children,
  ...props
}) => {
  const variantStyles = {
    default:
      "liquid-glass-subtle text-secondary-text border-white/[0.12]",
    subtle: "bg-white/[0.04] text-secondary-text border-white/[0.08]",
    cyan: "liquid-glass-cyan text-cyan border-cyan/35 shadow-[0_0_20px_rgba(12,192,253,0.18)]",
  };

  const sizeStyles = {
    sm: "text-[10px] px-2.5 py-0.5 gap-1.5",
    md: "text-xs px-3.5 py-1 gap-2",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center font-mono font-medium tracking-wider uppercase select-none rounded-full border relative overflow-hidden",
        sizeStyles[size],
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      <span
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none"
        aria-hidden="true"
      />
      {children}
    </span>
  );
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "cyan" | "pulse";
  size?: "sm" | "md";
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "default",
  size = "md",
  children,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center font-mono font-medium tracking-wider uppercase select-none rounded-full border";

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5 gap-1.5",
    md: "text-xs px-3 py-1 gap-2",
  };

  const variantStyles = {
    default: "bg-surface text-secondary-text border-border-subtle",
    cyan: "bg-cyan/10 text-cyan border-cyan/30 shadow-[0_0_12px_rgba(12,192,253,0.15)]",
    pulse: "bg-surface text-primary-text border-border-subtle",
  };

  return (
    <span
      className={cn(
        baseStyles,
        sizeStyles[size],
        variantStyles[variant],
        className,
      )}
      {...props}
    >
      {variant === "pulse" && (
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan" />
        </span>
      )}
      <span>{children}</span>
    </span>
  );
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "glass";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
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
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref,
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
        disabled={disabled}
        className={cn(
          baseStyles,
          sizeStyles[size],
          variantStyles[variant],
          fullWidth && "w-full",
          className,
        )}
        {...props}
      >
        {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
      </button>
    );
  },
);
Button.displayName = "Button";

export function PreviewSiteLink({
  href,
  siteOrigin,
  children,
  className,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string | null | undefined;
  siteOrigin: string;
}) {
  const resolved = resolvePreviewSiteHref(href, siteOrigin);
  const isHash = resolved.startsWith("#");
  return (
    <a
      href={resolved}
      target={isHash ? undefined : "_blank"}
      rel={isHash ? undefined : "noopener noreferrer"}
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}

export function renderSocialGlyph(label: string, className = "w-4 h-4") {
  switch (label.toLowerCase()) {
    case "instagram":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case "linkedin":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case "facebook":
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
        </svg>
      );
  }
}
