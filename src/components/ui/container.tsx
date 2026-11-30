import * as React from "react";
import { cn } from "@/lib/utils";

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "narrow" | "default" | "wide" | "full";
  as?: React.ElementType;
}

export const Container: React.FC<ContainerProps> = ({
  className,
  size = "default",
  as: Component = "div",
  children,
  ...props
}) => {
  const sizeStyles = {
    narrow: "container-narrow",
    default: "container-custom",
    wide: "container-wide",
    full: "w-full px-4 sm:px-6 lg:px-8",
  };

  return (
    <Component className={cn(sizeStyles[size], className)} {...props}>
      {children}
    </Component>
  );
};

