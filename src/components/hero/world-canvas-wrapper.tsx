"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { HeroStaticFallback } from "./hero-static-fallback";
import { OrganicSculptureScene } from "./organic-sculpture";

interface WorldCanvasWrapperProps {
  scrollProgress: number; // 0.0 (closed resting hero) to 1.0 (blossomed nebula)
  scrollProgressRef?: React.RefObject<number>;
  forceFallback?: boolean;
  className?: string;
}

// WebGL context support check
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

export const WorldCanvasInnerComponent: React.FC<WorldCanvasWrapperProps> = ({
  scrollProgress,
  scrollProgressRef,
  forceFallback = false,
  className = "",
}) => {
  const [isMounted, setIsMounted] = React.useState(false);
  const [isSceneReady, setIsSceneReady] = React.useState(false);
  const [hasWebGL, setHasWebGL] = React.useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = React.useState(false);
  const [isInView, setIsInView] = React.useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setIsMounted(true);
    setHasWebGL(checkWebGLSupport());

    // Native prefers-reduced-motion media query check
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  // Efficient Background Processing: Pause WebGL render loop when hero is off-screen
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      {
        rootMargin: "250px", // pre-render buffer so canvas is already running when scrolling back up
        threshold: 0,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallbackNode = (
    <HeroStaticFallback
      conceptName="Organic Radial Sculpture"
      scrollProgress={scrollProgress}
      prefersReducedMotion={prefersReducedMotion}
    />
  );

  // SSR placeholder matching exact dimensions
  if (!isMounted) {
    return (
      <div className={`w-full h-full ${className}`} aria-hidden="true">
        {fallbackNode}
      </div>
    );
  }

  // Fallback when forced, WebGL unsupported, or reduced motion preferred
  if (forceFallback || !hasWebGL || prefersReducedMotion) {
    return (
      <div className={`w-full h-full ${className}`} aria-hidden="true">
        {fallbackNode}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      aria-hidden="true"
      role="presentation"
    >
      <CanvasErrorBoundary fallback={fallbackNode}>
        {!isSceneReady && (
          <div className="absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-500">
            {fallbackNode}
          </div>
        )}
        <Canvas
          frameloop={isInView ? "always" : "never"}
          dpr={[1, 2]}
          camera={{ position: [0, 0, 7.2], fov: 45, near: 0.1, far: 100 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.25,
          }}
          onCreated={({ gl, scene, camera }) => {
            try {
              gl.compile(scene, camera);
            } catch {
              // fallback gracefully
            }
            setIsSceneReady(true);
          }}
          className={`w-full h-full transition-opacity duration-500 ${
            isSceneReady ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
          role="presentation"
        >
          <React.Suspense fallback={null}>
            <OrganicSculptureScene
              scrollProgress={scrollProgress}
              scrollProgressRef={scrollProgressRef}
            />
          </React.Suspense>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

export const WorldCanvasInner = React.memo(WorldCanvasInnerComponent);

// Export dynamically imported wrapper with ssr: false for hydration safety
export const WorldCanvasWrapper = dynamic(
  () => Promise.resolve(WorldCanvasInner),
  {
    ssr: false,
    loading: () => <HeroStaticFallback conceptName="Organic Radial Sculpture" />,
  }
);
