"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface TiltCard3DProps extends React.HTMLAttributes<HTMLElement> {
  as?: "article" | "div";
  isGold?: boolean;
  maxTilt?: number;
  children: React.ReactNode;
}

/**
 * Lightweight GPU-only 3D perspective tilt wrapper.
 * Mutates CSS custom properties directly on the DOM node via rAF (zero React re-renders,
 * zero backdrop-filter cost) and respects prefers-reduced-motion & touch devices.
 */
export function TiltCard3D({
  as: Tag = "div",
  isGold = false,
  maxTilt = 6,
  className,
  children,
  ...rest
}: TiltCard3DProps) {
  const cardRef = React.useRef<HTMLElement | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const canTiltRef = React.useRef(false);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    canTiltRef.current = finePointer && !reducedMotion;

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handleMouseMove = React.useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (!canTiltRef.current || !cardRef.current) return;
      const clientX = event.clientX;
      const clientY = event.clientY;

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }

      rafRef.current = requestAnimationFrame(() => {
        const el = cardRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const px = (clientX - rect.left) / rect.width;
        const py = (clientY - rect.top) / rect.height;
        const rotateY = (px - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - py) * (maxTilt * 2);

        el.style.setProperty("--rx", `${rotateX.toFixed(2)}deg`);
        el.style.setProperty("--ry", `${rotateY.toFixed(2)}deg`);
        el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
        el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        el.style.setProperty("--ty", "-6px");
      });
    },
    [maxTilt]
  );

  const handleMouseLeave = React.useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--ty", "0px");
  }, []);

  const Component = Tag as React.ElementType;

  return (
    <Component
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={cn(
        "tilt-card-3d liquid-glass-3d group relative",
        isGold && "portfolio-card-gold tilt-card-3d-gold",
        className
      )}
      {...rest}
    >
      <div className="tilt-card-sheen pointer-events-none" aria-hidden="true" />
      {children}
    </Component>
  );
}
