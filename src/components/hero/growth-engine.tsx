"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import * as THREE from "three";

/**
 * THE DIGITAL GROWTH ENGINE — Talentwave Digital 3D Experience
 *
 * Strict Brand Palette:
 * - Primary Purple: #8428A8
 * - Secondary Purple: #8B5CF6
 * - Deep Purple: #3B0A6B
 * - Electric Cyan Accent: #0CC0FD (illuminated edges, circuits, data flow)
 * - Surface / Contrast: #15171C / #08090B
 *
 * Visual Metaphor:
 * A connected digital growth ecosystem composed of:
 * 1. Central Core: Client's enterprise foundation & strategy (Deep Purple & Obsidian).
 * 2. Presence Wings: Website development & Brand infrastructure (Primary Purple #8428A8).
 * 3. Acquisition Conduits: Multi-channel Google/Meta Ads & SEO relays (Secondary Purple #8B5CF6).
 * 4. Automation Pathways: AI routing, CRM data pipelines with flowing cyan pulses.
 * 5. Ascending Spire: Upward scaling trajectory representing measurable business growth.
 */

interface GrowthEngineSceneProps {
  scrollProgress: number; // 0.0 to 1.0 driving the 5 stages
}

export const GrowthEngineScene: React.FC<GrowthEngineSceneProps> = ({ scrollProgress }) => {
  const { viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  // Refs for animated groups and elements
  const rootGroupRef = React.useRef<THREE.Group>(null);
  const coreRef = React.useRef<THREE.Group>(null);
  const presenceLeftRef = React.useRef<THREE.Group>(null);
  const presenceRightRef = React.useRef<THREE.Group>(null);
  const acquisitionGroupRef = React.useRef<THREE.Group>(null);
  const automationGroupRef = React.useRef<THREE.Group>(null);
  const growthSpireRef = React.useRef<THREE.Group>(null);

  // Data pulse nodes refs
  const pulseNode1Ref = React.useRef<THREE.Mesh>(null);
  const pulseNode2Ref = React.useRef<THREE.Mesh>(null);
  const pulseNode3Ref = React.useRef<THREE.Mesh>(null);
  const pulseNode4Ref = React.useRef<THREE.Mesh>(null);

  // Smooth lerped progress value for cinematic transitions
  const smoothProgress = React.useRef(0);

  // ─── STRICT TALENTWAVE BRAND MATERIALS ─────────────────────────────────────

  // 1. Deep Obsidian / Violet Core Base
  const deepCoreMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#15171C"),
      emissive: new THREE.Color("#1A0730"),
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      reflectivity: 0.95,
    });
  }, []);

  // 2. Primary Purple (#8428A8) — Digital Presence & Web Infrastructure
  const primaryPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#8428A8"),
      emissive: new THREE.Color("#3B0A6B"),
      emissiveIntensity: 0.35,
      metalness: 0.75,
      roughness: 0.22,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
    });
  }, []);

  // 3. Secondary Purple (#8B5CF6) — Customer Acquisition Conduits
  const secondaryPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#8B5CF6"),
      emissive: new THREE.Color("#4C1D95"),
      emissiveIntensity: 0.4,
      metalness: 0.65,
      roughness: 0.25,
      clearcoat: 0.6,
    });
  }, []);

  // 4. Deep Purple (#3B0A6B) — Structural Foundations & Plinths
  const deepPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#3B0A6B"),
      emissive: new THREE.Color("#1A0533"),
      metalness: 0.85,
      roughness: 0.3,
      clearcoat: 0.5,
    });
  }, []);

  // 5. Electric Cyan (#0CC0FD) — Illuminated Vector Edges & Data Lines
  const cyanEdgeMaterial = React.useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: new THREE.Color("#0CC0FD"),
      transparent: true,
      opacity: 0.85,
    });
  }, []);

  // 6. Cyan Pulse Glow Material
  const cyanGlowMaterial = React.useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color("#0CC0FD"),
    });
  }, []);

  // ─── GEOMETRIES ────────────────────────────────────────────────────────────
  const boxPresenceGeom = React.useMemo(() => new THREE.BoxGeometry(1.6, 0.25, 1.2), []);
  const boxPresenceEdges = React.useMemo(() => new THREE.EdgesGeometry(boxPresenceGeom), [boxPresenceGeom]);

  const conduitGeom = React.useMemo(() => new THREE.BoxGeometry(1.2, 0.14, 0.8), []);
  const conduitEdges = React.useMemo(() => new THREE.EdgesGeometry(conduitGeom), [conduitGeom]);

  // ─── FRAME TICK: SCROLL INTERPOLATION & MOTION ─────────────────────────────
  useFrame((state) => {
    const time = performance.now() * 0.001;

    // Smoothly lerp towards target scroll progress (avoids jitter, ensures cinematic feel)
    smoothProgress.current = THREE.MathUtils.lerp(smoothProgress.current, scrollProgress, 0.06);
    const p = smoothProgress.current;

    // Root Group pointer-parallax with subtle responsive damping
    if (rootGroupRef.current) {
      const targetParallaxX = state.pointer.x * 0.2;
      const targetParallaxY = -state.pointer.y * 0.15;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetParallaxX + (time * 0.05),
        0.04
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetParallaxY,
        0.04
      );
    }

    // ─── STAGE 1: CORE ARCHITECTURE (0.00 – 0.25) ───────────────────────────
    if (coreRef.current) {
      // Gentle breathing idle float
      coreRef.current.position.y = Math.sin(time * 0.8) * 0.06;
      coreRef.current.rotation.y = time * 0.08;
    }

    // ─── STAGE 2: DIGITAL PRESENCE WINGS (0.20 – 0.50) ──────────────────────
    // Wings extend and lock into core as scroll advances past stage 1
    const presenceFactor = THREE.MathUtils.clamp((p - 0.15) / 0.25, 0, 1);
    if (presenceLeftRef.current && presenceRightRef.current) {
      const leftTargetX = THREE.MathUtils.lerp(-2.2, -1.25, presenceFactor);
      const rightTargetX = THREE.MathUtils.lerp(2.2, 1.25, presenceFactor);
      presenceLeftRef.current.position.x = leftTargetX;
      presenceRightRef.current.position.x = rightTargetX;
      presenceLeftRef.current.position.y = -0.3 + Math.sin(time * 0.9 + 1) * 0.04;
      presenceRightRef.current.position.y = -0.3 + Math.sin(time * 0.9 + 2) * 0.04;
      presenceLeftRef.current.scale.setScalar(THREE.MathUtils.lerp(0.6, 1.0, presenceFactor));
      presenceRightRef.current.scale.setScalar(THREE.MathUtils.lerp(0.6, 1.0, presenceFactor));
    }

    // ─── STAGE 3: ACQUISITION CONDUITS (0.40 – 0.70) ────────────────────────
    // Radial conduits deploy outward into ingestion configuration
    const acqFactor = THREE.MathUtils.clamp((p - 0.35) / 0.25, 0, 1);
    if (acquisitionGroupRef.current) {
      acquisitionGroupRef.current.rotation.y = -time * 0.1 + (p * 0.8);
      acquisitionGroupRef.current.scale.setScalar(THREE.MathUtils.lerp(0.5, 1.0, acqFactor));
      acquisitionGroupRef.current.position.y = THREE.MathUtils.lerp(-1.2, -0.6, acqFactor);
    }

    // ─── STAGE 4: AUTOMATION PATHWAYS (0.60 – 0.85) ─────────────────────────
    // Cyan pulses travel along circuit pathways showing data moving through ecosystem
    const autoFactor = THREE.MathUtils.clamp((p - 0.55) / 0.25, 0, 1);
    const pulseSpeed = 2.0 + (p * 3.5);

    if (pulseNode1Ref.current) {
      const t = (time * pulseSpeed) % 1;
      pulseNode1Ref.current.position.x = THREE.MathUtils.lerp(-2.0, 0, t);
      pulseNode1Ref.current.position.y = THREE.MathUtils.lerp(-0.6, 0.4, t);
      pulseNode1Ref.current.position.z = THREE.MathUtils.lerp(1.2, 0, t);
      pulseNode1Ref.current.scale.setScalar(autoFactor * (0.8 + Math.sin(t * Math.PI) * 0.4));
    }
    if (pulseNode2Ref.current) {
      const t = ((time * pulseSpeed) + 0.25) % 1;
      pulseNode2Ref.current.position.x = THREE.MathUtils.lerp(2.0, 0, t);
      pulseNode2Ref.current.position.y = THREE.MathUtils.lerp(-0.6, 0.4, t);
      pulseNode2Ref.current.position.z = THREE.MathUtils.lerp(1.2, 0, t);
      pulseNode2Ref.current.scale.setScalar(autoFactor * (0.8 + Math.sin(t * Math.PI) * 0.4));
    }
    if (pulseNode3Ref.current) {
      const t = ((time * pulseSpeed) + 0.5) % 1;
      pulseNode3Ref.current.position.x = THREE.MathUtils.lerp(0, 0, t);
      pulseNode3Ref.current.position.y = THREE.MathUtils.lerp(0.4, 2.2, t);
      pulseNode3Ref.current.position.z = THREE.MathUtils.lerp(0, 0, t);
      pulseNode3Ref.current.scale.setScalar(autoFactor * (0.9 + Math.sin(t * Math.PI) * 0.5));
    }
    if (pulseNode4Ref.current) {
      const t = ((time * pulseSpeed) + 0.75) % 1;
      pulseNode4Ref.current.position.x = THREE.MathUtils.lerp(0, -1.2, t);
      pulseNode4Ref.current.position.y = THREE.MathUtils.lerp(-0.2, -0.8, t);
      pulseNode4Ref.current.position.z = THREE.MathUtils.lerp(-1.0, 0, t);
      pulseNode4Ref.current.scale.setScalar(autoFactor * (0.7 + Math.sin(t * Math.PI) * 0.3));
    }

    // ─── STAGE 5: UNIFIED GROWTH ENGINE (0.80 – 1.00) ───────────────────────
    // Spire ascends upward, whole engine achieves maximum structural alignment
    const growthFactor = THREE.MathUtils.clamp((p - 0.75) / 0.25, 0, 1);
    if (growthSpireRef.current) {
      growthSpireRef.current.position.y = THREE.MathUtils.lerp(1.4, 2.2, growthFactor);
      growthSpireRef.current.rotation.y = time * 0.2;
      growthSpireRef.current.scale.setScalar(THREE.MathUtils.lerp(0.8, 1.15, growthFactor));
    }
  });

  return (
    <>
      {/* ─── LIGHTING RIG (STRICT TALENTWAVE PALETTE) ────────────────────────── */}
      {/* Deep Violet Ambient Fill */}
      <ambientLight color="#1A0730" intensity={2.0} />

      {/* Main Directional Key Light: Electric Cyan */}
      <directionalLight
        color="#0CC0FD"
        intensity={6.0}
        position={[6, 8, 6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Secondary Fill: Secondary Purple (#8B5CF6) */}
      <directionalLight
        color="#8B5CF6"
        intensity={5.5}
        position={[-6, 6, 4]}
      />

      {/* Ground & Rim Fill: Deep Purple (#3B0A6B) */}
      <directionalLight
        color="#3B0A6B"
        intensity={6.0}
        position={[0, -4, -6]}
      />

      {/* Core Internal Telemetry Light: Cyan Point Light */}
      <pointLight
        color="#0CC0FD"
        intensity={10.0}
        distance={8}
        position={[0, 0.4, 0]}
      />

      {/* Primary Purple Base Light */}
      <pointLight
        color="#8428A8"
        intensity={8.0}
        distance={10}
        position={[0, -2, 2]}
      />

      {/* ─── ROOT COMPOSITION ────────────────────────────────────────────────── */}
      <group
        ref={rootGroupRef}
        position={isMobile ? [0, -0.2, 0] : [0.4, 0, 0]}
        scale={isMobile ? 0.78 : 1.0}
      >
        {/* 1. CENTRAL BUSINESS CORE (STAGE 1: STRATEGY) */}
        <group ref={coreRef} position={[0, 0, 0]}>
          {/* Main Faceted Monolithic Core Prism */}
          <mesh material={deepCoreMaterial} position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.7, 0.95, 2.8, 6]} />
          </mesh>

          {/* Internal Cyan Glowing Data Spine */}
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.1, 0.1, 2.9, 12]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>

          {/* Cyan Vector Seam Rings on Core */}
          <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.78, 0.015, 12, 48]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>
          <mesh position={[0, -0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.88, 0.015, 12, 48]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>
        </group>

        {/* 2. DIGITAL PRESENCE MODULES (STAGE 2: BRAND & WEB INFRASTRUCTURE) */}
        {/* Left Cantilever Wing (Web Development & Systems) */}
        <group ref={presenceLeftRef} position={[-1.25, -0.3, 0.1]} rotation={[0, 0.25, 0]}>
          <mesh material={primaryPurpleMaterial} geometry={boxPresenceGeom} />
          <lineSegments geometry={boxPresenceEdges} material={cyanEdgeMaterial} />
          {/* Subordinate Relay Crystal */}
          <mesh
            material={deepPurpleMaterial}
            position={[-0.9, 0.3, 0]}
            rotation={[0.2, 0.4, 0.1]}
          >
            <octahedronGeometry args={[0.28, 0]} />
          </mesh>
        </group>

        {/* Right Cantilever Wing (Creative, Content & Brand Identity) */}
        <group ref={presenceRightRef} position={[1.25, -0.3, -0.1]} rotation={[0, -0.25, 0]}>
          <mesh material={primaryPurpleMaterial} geometry={boxPresenceGeom} />
          <lineSegments geometry={boxPresenceEdges} material={cyanEdgeMaterial} />
          {/* Subordinate Relay Crystal */}
          <mesh
            material={deepPurpleMaterial}
            position={[0.9, 0.3, 0]}
            rotation={[-0.2, 0.5, -0.1]}
          >
            <octahedronGeometry args={[0.28, 0]} />
          </mesh>
        </group>

        {/* 3. ACQUISITION CONDUITS & RELAYS (STAGE 3: ADS, SEO & CHANNELS) */}
        <group ref={acquisitionGroupRef} position={[0, -0.6, 0]}>
          {/* Ingestion Conduits extending radially */}
          {/* Conduit A (Google Ads Channel - Front Right) */}
          <group position={[1.5, 0, 1.1]} rotation={[0, -0.6, 0]}>
            <mesh material={secondaryPurpleMaterial} geometry={conduitGeom} />
            <lineSegments geometry={conduitEdges} material={cyanEdgeMaterial} />
            <mesh material={deepCoreMaterial} position={[0.7, 0.18, 0]}>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
            </mesh>
          </group>

          {/* Conduit B (Meta Ads Channel - Front Left) */}
          <group position={[-1.5, 0, 1.1]} rotation={[0, 0.6, 0]}>
            <mesh material={secondaryPurpleMaterial} geometry={conduitGeom} />
            <lineSegments geometry={conduitEdges} material={cyanEdgeMaterial} />
            <mesh material={deepCoreMaterial} position={[-0.7, 0.18, 0]}>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
            </mesh>
          </group>

          {/* Conduit C (SEO & Organic Search - Rear Left) */}
          <group position={[-1.4, 0, -1.2]} rotation={[0, -0.5, 0]}>
            <mesh material={secondaryPurpleMaterial} geometry={conduitGeom} />
            <lineSegments geometry={conduitEdges} material={cyanEdgeMaterial} />
          </group>

          {/* Conduit D (Content & Social Funnels - Rear Right) */}
          <group position={[1.4, 0, -1.2]} rotation={[0, 0.5, 0]}>
            <mesh material={secondaryPurpleMaterial} geometry={conduitGeom} />
            <lineSegments geometry={conduitEdges} material={cyanEdgeMaterial} />
          </group>

          {/* Circular Data Bus Ring connecting all channels */}
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.2, 0.018, 16, 64]} />
            <meshBasicMaterial color="#0CC0FD" transparent opacity={0.6} />
          </mesh>
        </group>

        {/* 4. AUTOMATION & LEAD ROUTING PATHWAYS (STAGE 4: CONNECTED FLOW) */}
        <group ref={automationGroupRef}>
          {/* Circuit Trace Lines from channels into the hub */}
          {/* Trace Line 1 */}
          <mesh position={[-0.9, -0.1, 0.6]} rotation={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 2.1, 8]} />
            <meshBasicMaterial color="#0CC0FD" transparent opacity={0.8} />
          </mesh>
          {/* Trace Line 2 */}
          <mesh position={[0.9, -0.1, 0.6]} rotation={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 2.1, 8]} />
            <meshBasicMaterial color="#0CC0FD" transparent opacity={0.8} />
          </mesh>
          {/* Trace Line 3 (Vertical Conversion Conduit) */}
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.8, 8]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>

          {/* Flowing Cyan Pulse Nodes (Animate dynamically via useFrame) */}
          <mesh ref={pulseNode1Ref} material={cyanGlowMaterial}>
            <sphereGeometry args={[0.07, 16, 16]} />
          </mesh>
          <mesh ref={pulseNode2Ref} material={cyanGlowMaterial}>
            <sphereGeometry args={[0.07, 16, 16]} />
          </mesh>
          <mesh ref={pulseNode3Ref} material={cyanGlowMaterial}>
            <sphereGeometry args={[0.09, 16, 16]} />
          </mesh>
          <mesh ref={pulseNode4Ref} material={cyanGlowMaterial}>
            <sphereGeometry args={[0.06, 16, 16]} />
          </mesh>
        </group>

        {/* 5. ASCENDING GROWTH SPIRE (STAGE 5: UNIFIED SCALE) */}
        <group ref={growthSpireRef} position={[0, 1.6, 0]}>
          {/* Ascending Hexagonal Spire Crown */}
          <mesh material={primaryPurpleMaterial} position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.2, 0.55, 1.2, 6]} />
          </mesh>
          <lineSegments
            geometry={new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.2, 0.55, 1.2, 6))}
            material={cyanEdgeMaterial}
            position={[0, 0.4, 0]}
          />
          {/* Floating Spire Tip in Secondary Purple */}
          <mesh material={secondaryPurpleMaterial} position={[0, 1.15, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
          </mesh>
          {/* Upward Laser Vector Needle in Cyan */}
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 1.5, 8]} />
            <meshBasicMaterial color="#0CC0FD" transparent opacity={0.7} />
          </mesh>
        </group>

        {/* 6. STRUCTURAL BASE PLINTH (GROUNDING THE INSTALLATION) */}
        <group position={[0, -1.5, 0]}>
          {/* Stepped Plinth Tier 1 (Deep Purple #3B0A6B) */}
          <mesh material={deepPurpleMaterial} position={[0, -0.15, 0]} receiveShadow>
            <cylinderGeometry args={[2.6, 2.8, 0.3, 36]} />
          </mesh>
          {/* Stepped Plinth Tier 2 (Surface Dark #15171C) */}
          <mesh material={deepCoreMaterial} position={[0, -0.4, 0]} receiveShadow>
            <cylinderGeometry args={[3.2, 3.4, 0.3, 36]} />
          </mesh>
          {/* Perimeter Cyan Accent Ring */}
          <mesh position={[0, 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.62, 0.015, 12, 64]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>
        </group>

      </group>

      {/* ─── REALISTIC PHYSICAL CONTACT SHADOW ─────────────────────────────── */}
      <ContactShadows
        position={[0, -2.1, 0]}
        opacity={0.75}
        scale={16}
        blur={2.0}
        far={4.0}
        resolution={256}
        color="#08090B"
      />
    </>
  );
};

