import * as React from "react";
import NextLink, { type LinkProps as NextLinkProps } from "next/link";
import { cn } from "@/lib/utils";

export interface CustomLinkProps extends NextLinkProps {
  className?: string;
  children: React.ReactNode;
  external?: boolean;
  variant?: "inline" | "editorial" | "nav";
}

export const Link: React.FC<CustomLinkProps> = ({
  className,
  children,
  external = false,
  variant = "inline",
  href,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-cyan focus-visible:outline-offset-2";

  const variantStyles = {
    inline:
      "text-cyan hover:text-cyan-hover underline underline-offset-4 decoration-cyan/40 hover:decoration-cyan",
    editorial:
      "text-primary-text hover:text-cyan font-display tracking-tight transition-all duration-300",
    nav: "text-secondary-text hover:text-primary-text font-display text-sm tracking-wide uppercase",
  };

  const externalProps = external
    ? {
        target: "_blank",
        rel: "noopener noreferrer",
      }
    : {};

  return (
    <NextLink
      href={href}
      className={cn(baseStyles, variantStyles[variant], className)}
      {...externalProps}
      {...props}
    >
      {children}
    </NextLink>
  );
};

