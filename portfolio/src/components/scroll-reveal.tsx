"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  distance?: number;
  className?: string;
  as?: React.ElementType;
  once?: boolean;
}

type ObserverCallback = (visible: boolean) => void;

const observerCallbacks = new WeakMap<Element, { once: boolean; cb: ObserverCallback }>();
let sharedObserver: IntersectionObserver | null = null;

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const entryData = observerCallbacks.get(entry.target);
          if (!entryData) continue;
          if (entry.isIntersecting) {
            entryData.cb(true);
            if (entryData.once) {
              sharedObserver?.unobserve(entry.target);
              observerCallbacks.delete(entry.target);
            }
          } else if (!entryData.once) {
            entryData.cb(false);
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -30px 0px",
      }
    );
  }
  return sharedObserver;
}

/**
 * Scroll-driven entrance animation with shared singleton IntersectionObserver
 * to avoid per-card observer allocation and keep scroll frames smooth.
 */
export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  delay = 0,
  duration = 480,
  direction = "up",
  distance = 16,
  className,
  as: Component = "div",
  once = true,
  style,
  ...props
}) => {
  const [isVisible, setIsVisible] = React.useState(false);
  const domRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setIsVisible(true);
      return;
    }

    const currentEl = domRef.current;
    const observer = getSharedObserver();
    if (!currentEl || !observer) {
      setIsVisible(true);
      return;
    }

    observerCallbacks.set(currentEl, {
      once,
      cb: (visible) => setIsVisible(visible),
    });
    observer.observe(currentEl);

    return () => {
      observer.unobserve(currentEl);
      observerCallbacks.delete(currentEl);
    };
  }, [once]);

  const getTransform = () => {
    if (isVisible) return "translate3d(0, 0, 0)";
    switch (direction) {
      case "up":
        return `translate3d(0, ${distance}px, 0)`;
      case "down":
        return `translate3d(0, -${distance}px, 0)`;
      case "left":
        return `translate3d(${distance}px, 0, 0)`;
      case "right":
        return `translate3d(-${distance}px, 0, 0)`;
      case "none":
      default:
        return "translate3d(0, 0, 0)";
    }
  };

  return (
    <Component
      ref={domRef}
      className={cn(
        "transition-[opacity,transform] motion-reduce:transition-none",
        className
      )}
      style={{
        ...style,
        opacity: isVisible ? 1 : 0,
        transform: getTransform(),
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      {...props}
    >
      {children}
    </Component>
  );
};
