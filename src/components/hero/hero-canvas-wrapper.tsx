"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import { HeroStaticFallback } from "./hero-static-fallback";
import { ChromaticArchitectureScene } from "./chromatic-architecture";

interface HeroCanvasWrapperProps {
  forceFallback?: boolean;
  className?: string;
}

// WebGL context detection utility
function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl") || canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn("Canvas runtime error caught by boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const HeroCanvasInner: React.FC<HeroCanvasWrapperProps> = ({
  forceFallback = false,
  className = "",
}) => {
  const [isMounted, setIsMounted] = React.useState(false);
  const [hasWebGL, setHasWebGL] = React.useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    setHasWebGL(checkWebGLSupport());

    // Native prefers-reduced-motion media query detection & listener
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const fallbackNode = <HeroStaticFallback conceptName="Chromatic Digital Architecture" />;

  // SSR placeholder matching dimensions to eliminate layout shifts
  if (!isMounted) {
    return (
      <div className={`w-full h-[520px] lg:h-[660px] ${className}`} aria-hidden="true">
        {fallbackNode}
      </div>
    );
  }

  // Graceful degradation when forced, unsupported, or reduced-motion preferred
  if (forceFallback || !hasWebGL || prefersReducedMotion) {
    return (
      <div className={`w-full h-[520px] lg:h-[660px] ${className}`} aria-hidden="true">
        {fallbackNode}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-[520px] lg:h-[660px] overflow-hidden rounded-2xl bg-transparent select-none ${className}`}
      aria-hidden="true"
      role="presentation"
    >
      {/* Subtle radial ambient depth backdrop behind the WebGL canvas */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,81,255,0.14)_0%,rgba(255,0,122,0.08)_45%,rgba(8,9,11,0)_75%)] pointer-events-none"
        aria-hidden="true"
      />

      <CanvasErrorBoundary fallback={fallbackNode}>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 7.8], fov: 42 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
          }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-hidden="true"
          role="presentation"
        >
          <React.Suspense fallback={null}>
            <ChromaticArchitectureScene />
          </React.Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

// Export dynamically imported wrapper with ssr: false for rock-solid hydration safety
export const HeroCanvasWrapper = dynamic(
  () => Promise.resolve(HeroCanvasInner),
  {
    ssr: false,
    loading: () => <HeroStaticFallback conceptName="Chromatic Digital Architecture" />,
  }
);
