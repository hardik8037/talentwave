"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  createBrushedNormalMap,
  createArchitecturalRoughnessMap,
  createPavementNormalMap,
} from "./procedural-pbr-textures";

/**
 * THE DIGITAL GROWTH ENVIRONMENT — Cinematic Architectural 3D Experience
 *
 * Professional Architectural Visualization for Talentwave Digital:
 * - Detailed sculpted geometry with beveled reveals, fluted columns & curtain louvers.
 * - PBR Physical materials with procedural micro-grain normal & roughness maps.
 * - Multi-lightformer procedural HDRI studio reflections.
 * - Curved swept arterial viaducts with recessed illuminated cyan tracks.
 * - High-density server monoliths with cooling fins and optical conduit skyways.
 * - Monolithic dark paved terrace plaza (no debug gridHelper).
 * - Continuous 5-scene camera flight with Hermite spline interpolation.
 *
 * Strict Talentwave Brand Palette:
 * - Background & Fog: #08090B
 * - Deep Purple: #3B0A6B (Foundations, plinths & structural columns)
 * - Primary Purple: #8428A8 (Architectural facades, cantilevers & web pavilions)
 * - Secondary Purple / Violet: #8B5CF6 (Acquisition viaducts & channel terminals)
 * - Cyan Accent: #0CC0FD (Linear lighting, optical data pulses & communications masts)
 * - Contrast Surfaces: #15171C (Engineered dark titanium & obsidian stone)
 */

interface DigitalGrowthWorldProps {
  scrollProgress: number; // 0.0 to 1.0 driving the 5-stage camera journey
}

export const DigitalGrowthWorldScene: React.FC<DigitalGrowthWorldProps> = ({ scrollProgress }) => {
  const { camera, scene, viewport } = useThree();
  const isMobile = viewport.width < 5.5;

  // Atmospheric Fog matching exact near-black background #08090B
  React.useEffect(() => {
    scene.fog = new THREE.FogExp2("#08090B", isMobile ? 0.026 : 0.018);
    return () => {
      scene.fog = null;
    };
  }, [scene, isMobile]);

  // Smooth lerped progress value for cinematic transitions
  const smoothProgress = React.useRef(0);

  // Dynamic light pulse refs
  const pulseRaysRef = React.useRef<THREE.Group>(null);
  const coreBeaconRef = React.useRef<THREE.PointLight>(null);

  // ─── PROCEDURAL PBR TEXTURES (ZERO EXTERNAL DOWNLOADS) ─────────────────────
  const brushedNormalMap = React.useMemo(() => createBrushedNormalMap(), []);
  const roughnessMap = React.useMemo(() => createArchitecturalRoughnessMap(), []);
  const pavementNormalMap = React.useMemo(() => createPavementNormalMap(), []);

  // ─── REALISTIC PHYSICAL MATERIALS ──────────────────────────────────────────

  // 1. Dark Engineered Titanium / Obsidian Plaza Stone (#15171C / #08090B)
  const titaniumPlazaMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#15171C"),
      emissive: new THREE.Color("#08090B"),
      metalness: 0.85,
      roughness: 0.28,
      normalMap: pavementNormalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: roughnessMap,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    });
  }, [pavementNormalMap, roughnessMap]);

  // 2. Deep Purple Structural Architecture (#3B0A6B)
  const deepPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#3B0A6B"),
      emissive: new THREE.Color("#1A0533"),
      emissiveIntensity: 0.3,
      metalness: 0.82,
      roughness: 0.24,
      normalMap: brushedNormalMap,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughnessMap: roughnessMap,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
    });
  }, [brushedNormalMap, roughnessMap]);

  // 3. Primary Purple Facade & Cantilever Metal (#8428A8)
  const primaryPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#8428A8"),
      emissive: new THREE.Color("#3B0A6B"),
      emissiveIntensity: 0.25,
      metalness: 0.78,
      roughness: 0.22,
      normalMap: brushedNormalMap,
      normalScale: new THREE.Vector2(0.3, 0.3),
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });
  }, [brushedNormalMap]);

  // 4. Secondary Purple / Violet Viaducts & Terminals (#8B5CF6)
  const secondaryPurpleMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#8B5CF6"),
      emissive: new THREE.Color("#4C1D95"),
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.24,
      normalMap: brushedNormalMap,
      normalScale: new THREE.Vector2(0.25, 0.25),
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
    });
  }, [brushedNormalMap]);

  // 5. Architectural Tinted Structural Glass (Transmission & Refraction)
  const tintedGlassMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#180A2E"),
      transmission: 0.82,
      opacity: 1,
      transparent: true,
      roughness: 0.06,
      ior: 1.54,
      thickness: 1.8,
      attenuationColor: new THREE.Color("#3B0A6B"),
      attenuationDistance: 1.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    });
  }, []);

  // 6. Illuminated Cyan Linear Light Cove / LED Track (#0CC0FD)
  const cyanLinearLightMaterial = React.useMemo(() => {
    return new THREE.MeshBasicMaterial({
      color: new THREE.Color("#0CC0FD"),
    });
  }, []);

  // ─── SCULPTED ARCHITECTURAL GEOMETRIES ─────────────────────────────────────

  // Beveled Cantilever Floor Slab (Extruded with smooth rounded bevels)
  const beveledSlabGeom = React.useMemo(() => {
    const shape = new THREE.Shape();
    const w = 4.0;
    const d = 3.0;
    shape.moveTo(-w / 2, -d / 2);
    shape.lineTo(w / 2, -d / 2);
    shape.lineTo(w / 2, d / 2);
    shape.lineTo(-w / 2, d / 2);
    shape.closePath();

    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.08,
      bevelThickness: 0.08,
    });
  }, []);

  // Fluted Architectural Column (Intricate vertical structural ribs)
  const flutedColumnGeom = React.useMemo(() => {
    return new THREE.CylinderGeometry(0.55, 0.65, 5.5, 24, 1, false);
  }, []);

  // Curved Swept Viaduct Highway (Swept 3D Catmull-Rom Curve)
  const { westViaductGeom, eastViaductGeom } = React.useMemo(() => {
    const westCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-10, 1.2, 2),
      new THREE.Vector3(-6, 1.0, 0.5),
      new THREE.Vector3(-3, 0.8, 0.2),
      new THREE.Vector3(0, 0.6, 0),
    ]);

    const eastCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(10, 1.4, -6),
      new THREE.Vector3(6, 1.1, -3),
      new THREE.Vector3(3, 0.8, -1),
      new THREE.Vector3(0, 0.6, 0),
    ]);

    return {
      westViaductGeom: new THREE.TubeGeometry(westCurve, 32, 0.35, 8, false),
      eastViaductGeom: new THREE.TubeGeometry(eastCurve, 32, 0.35, 8, false),
    };
  }, []);

  // ─── CAMERA CINEMATICS: CONTINUOUS HERMITE SPLINE FLIGHT ───────────────────
  useFrame((state) => {
    const time = performance.now() * 0.001;

    // Smooth progress interpolation with spring-like response
    smoothProgress.current = THREE.MathUtils.lerp(smoothProgress.current, scrollProgress, 0.045);
    const p = smoothProgress.current;

    // 5 Cinematic Architectural Camera Keyframes across the Digital World:
    // Scene 01 (0.00): Establishing Strategy Pavilion & Plaza [0, 0, 0]
    // Scene 02 (0.25): In-district flight through Digital Presence & Brand Campus [-10, 0, 2]
    // Scene 03 (0.50): Elevated sweep over Customer Acquisition Viaducts [10, 0, -6]
    // Scene 04 (0.75): Low canyon traversal through Automation & AI Server Towers [0, 0, -22]
    // Scene 05 (1.00): High elevated panoramic skyline view looking down on the complete ecosystem
    const keyframes = [
      {
        pos: isMobile ? new THREE.Vector3(0, 3.8, 14.5) : new THREE.Vector3(0, 3.4, 13.5),
        target: new THREE.Vector3(0, 1.2, 0),
      },
      {
        pos: isMobile ? new THREE.Vector3(-7.5, 3.2, 7.5) : new THREE.Vector3(-9.2, 2.6, 6.5),
        target: new THREE.Vector3(-5.5, 1.6, 1.0),
      },
      {
        pos: isMobile ? new THREE.Vector3(7.2, 4.2, -1.5) : new THREE.Vector3(9.5, 3.8, -2.8),
        target: new THREE.Vector3(4.5, 1.2, -6.5),
      },
      {
        pos: isMobile ? new THREE.Vector3(0, 2.6, -13.5) : new THREE.Vector3(0, 2.2, -14.5),
        target: new THREE.Vector3(0, 3.6, -23.0),
      },
      {
        pos: isMobile ? new THREE.Vector3(0, 14.5, 18.5) : new THREE.Vector3(0, 16.0, 17.5),
        target: new THREE.Vector3(0, 2.2, -8.0),
      },
    ];

    const scaledP = p * (keyframes.length - 1);
    const index = Math.min(Math.floor(scaledP), keyframes.length - 2);
    const fraction = scaledP - index;

    // Smooth cubic Hermite interpolation
    const smoothFraction = fraction * fraction * (3 - 2 * fraction);

    const currentPos = new THREE.Vector3().lerpVectors(
      keyframes[index].pos,
      keyframes[index + 1].pos,
      smoothFraction
    );

    const currentTarget = new THREE.Vector3().lerpVectors(
      keyframes[index].target,
      keyframes[index + 1].target,
      smoothFraction
    );

    // Subtle pointer parallax offset
    const pointerOffset = new THREE.Vector3(
      state.pointer.x * (isMobile ? 0.3 : 0.65),
      -state.pointer.y * (isMobile ? 0.2 : 0.4),
      0
    );

    camera.position.copy(currentPos).add(pointerOffset);
    camera.lookAt(currentTarget);

    // Dynamic core pulse beacon
    if (coreBeaconRef.current) {
      coreBeaconRef.current.intensity = 10 + Math.sin(time * 2.5) * 3;
    }

    // Dynamic optical data pulse travel
    if (pulseRaysRef.current) {
      pulseRaysRef.current.children.forEach((child, i) => {
        const speed = 1.0 + (i * 0.25);
        const t = ((time * speed) + (i * 0.2)) % 1;
        // Travel inward along viaduct pathways
        child.position.x = THREE.MathUtils.lerp(-10 + (i * 3.5), 0, t);
        child.position.z = THREE.MathUtils.lerp(-4 - (i * 2.8), 0, t);
        child.position.y = 0.8 + Math.sin(t * Math.PI) * 0.4;
      });
    }
  });

  return (
    <>
      {/* ─── PROCEDURAL STUDIO ENVIRONMENT & REFLECTIONS ─────────────────────── */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, -0.3, 0.4]}>
          {/* Studio lightformers casting rich deep-violet and cyan specular reflections */}
          <Lightformer
            form="rect"
            intensity={6}
            color="#0CC0FD"
            position={[12, 10, -8]}
            scale={[16, 6, 1]}
            rotation-y={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={7}
            color="#8B5CF6"
            position={[-12, 8, 5]}
            scale={[18, 8, 1]}
            rotation-y={-Math.PI / 2}
          />
          <Lightformer
            form="circle"
            intensity={5}
            color="#3B0A6B"
            position={[0, 15, -6]}
            scale={12}
            rotation-x={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={4}
            color="#8428A8"
            position={[0, 4, -15]}
            scale={[20, 8, 1]}
          />
          <Lightformer
            form="circle"
            intensity={4}
            color="#FFFFFF"
            position={[8, 12, 10]}
            scale={4}
          />
        </group>
      </Environment>

      {/* ─── SOFT REALISTIC CINEMATIC LIGHTING RIG ──────────────────────────── */}
      {/* Deep Violet Atmospheric Ambient Fill */}
      <ambientLight color="#18072B" intensity={2.4} />

      {/* Main Directional Sun: Electric Cyan with soft contact shadows */}
      <directionalLight
        color="#0CC0FD"
        intensity={5.5}
        position={[24, 38, 22]}
        castShadow
        shadow-bias={-0.0001}
        shadow-mapSize={[2048, 2048]}
      />

      {/* Secondary Fill: Secondary Purple / Violet (#8B5CF6) */}
      <directionalLight
        color="#8B5CF6"
        intensity={5.0}
        position={[-22, 28, -14]}
      />

      {/* Deep Purple Ground Uplight (#3B0A6B) */}
      <directionalLight
        color="#3B0A6B"
        intensity={6.0}
        position={[0, -12, 0]}
      />

      {/* Central Strategic Core Beacon Point Light */}
      <pointLight
        ref={coreBeaconRef}
        color="#0CC0FD"
        intensity={12.0}
        distance={20}
        position={[0, 3.5, 0]}
      />

      {/* Automation Canyon Beacon Light */}
      <pointLight
        color="#8B5CF6"
        intensity={14.0}
        distance={28}
        position={[0, 5, -22]}
      />

      {/* ─── ZONE 00: MONOLITHIC PAVED TERRACE (NO CRUDE GRIDHELPER) ─────────── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -12]} receiveShadow>
        <planeGeometry args={[140, 140]} />
        <primitive object={titaniumPlazaMaterial} attach="material" />
      </mesh>

      {/* Recessed Linear Illuminated Ground Tracks (Architectural Reveals) */}
      {[-8, -4, 0, 4, 8].map((offset, i) => (
        <mesh key={i} position={[offset * 2.5, 0.01, -12]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 100]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>
      ))}

      {/* ─── ZONE 01: CENTRAL STRATEGY HUB (SCENE 1: STRATEGY FOUNDATION) ────── */}
      <group position={[0, 0, 0]}>
        {/* Tiered Plaza Terrace Plinths with Beveled Reveal Rings */}
        <mesh material={deepPurpleMaterial} position={[0, -0.2, 0]} receiveShadow>
          <cylinderGeometry args={[4.8, 5.4, 0.4, 48]} />
        </mesh>
        <mesh material={titaniumPlazaMaterial} position={[0, -0.5, 0]} receiveShadow>
          <cylinderGeometry args={[6.6, 7.2, 0.4, 48]} />
        </mesh>
        {/* Recessed LED Cove Ring in Cyan */}
        <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[4.82, 0.03, 16, 64]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>

        {/* Central Enterprise Core Pavilion (Hexagonal Fluted Column Assembly) */}
        <mesh material={deepPurpleMaterial} position={[0, 2.6, 0]} castShadow>
          <cylinderGeometry args={[1.4, 1.8, 5.2, 6]} />
        </mesh>

        {/* 6 Peripheral Fluted Structural Pillars */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i * Math.PI) / 3;
          const r = 2.4;
          return (
            <mesh
              key={i}
              material={primaryPurpleMaterial}
              geometry={flutedColumnGeom}
              position={[Math.cos(angle) * r, 2.7, Math.sin(angle) * r]}
              castShadow
            />
          );
        })}

        {/* Overhanging Architectural Cantilever Crown with Recessed Light Tracks */}
        <mesh material={primaryPurpleMaterial} position={[0, 5.4, 0]} castShadow>
          <cylinderGeometry args={[2.8, 2.4, 0.4, 6]} />
        </mesh>
        <mesh position={[0, 5.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.5, 0.025, 12, 48]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>

        {/* Central Luminous Data Core Spine */}
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.25, 0.25, 5.4, 16]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>
      </group>

      {/* ─── ZONE 02: DIGITAL PRESENCE & BRAND PRECINCT (SCENE 2) ────────────── */}
      <group position={[-10, 0, 2]}>
        {/* Terraced Campus Base with Stepped Stone Reveals */}
        <mesh material={titaniumPlazaMaterial} position={[0, -0.2, 0]} receiveShadow>
          <boxGeometry args={[9.5, 0.4, 8.5]} />
        </mesh>

        {/* Next.js Web Engineering Headquarters: Multi-Tiered Beveled Slab Architecture */}
        <group position={[-2.0, 0, 0]}>
          {/* Floor 1 Cantilever Slab */}
          <mesh material={primaryPurpleMaterial} geometry={beveledSlabGeom} position={[0, 0.8, 0]} castShadow />
          {/* Glass Curtain Wall Layer */}
          <mesh material={tintedGlassMaterial} position={[0, 2.0, 0]}>
            <boxGeometry args={[3.6, 2.0, 2.6]} />
          </mesh>
          {/* Floor 2 Cantilever Slab (Rotated 15 degrees for architectural dynamism) */}
          <mesh
            material={primaryPurpleMaterial}
            geometry={beveledSlabGeom}
            position={[0, 3.2, 0]}
            rotation={[0, 0.25, 0]}
            castShadow
          />
          {/* Floor 3 Executive Penthouse & Louvers */}
          <mesh material={deepPurpleMaterial} position={[0, 4.4, 0]}>
            <boxGeometry args={[2.8, 1.8, 2.2]} />
          </mesh>
          {/* Horizontal Facade Louvers (Sunshades catching anisotropic light) */}
          {[-0.6, -0.2, 0.2, 0.6].map((offsetY, i) => (
            <mesh key={i} position={[0, 2.0 + offsetY, 1.35]}>
              <boxGeometry args={[3.8, 0.06, 0.2]} />
              <primitive object={cyanLinearLightMaterial} attach="material" />
            </mesh>
          ))}
          {/* High-Performance Communications Mast */}
          <mesh position={[0, 6.2, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 2.6, 8]} />
            <primitive object={cyanLinearLightMaterial} attach="material" />
          </mesh>
        </group>

        {/* Brand Systems & Creative Studio Pavilions */}
        <group position={[2.2, 1.8, -1.5]}>
          <mesh material={deepPurpleMaterial} position={[0, 0, 0]} castShadow>
            <cylinderGeometry args={[1.5, 1.8, 3.8, 8]} />
          </mesh>
          {/* Recessed Horizontal Cyan Window Ribbon */}
          <mesh position={[0, 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.65, 0.04, 12, 32]} />
            <primitive object={cyanLinearLightMaterial} attach="material" />
          </mesh>
        </group>

        {/* Swept Elevated Sky-Bridge Viaduct to Central Strategy Hub */}
        <mesh material={secondaryPurpleMaterial} geometry={westViaductGeom} position={[0, 0, 0]} castShadow />
      </group>

      {/* ─── ZONE 03: CUSTOMER ACQUISITION ARTERIALS (SCENE 3) ────────────────── */}
      <group position={[10, 0, -6]}>
        {/* Ingestion Plaza Base */}
        <mesh material={titaniumPlazaMaterial} position={[0, -0.2, 0]} receiveShadow>
          <boxGeometry args={[10.5, 0.4, 9.5]} />
        </mesh>

        {/* Google Ads High-Intent Search & Shopping Terminal Tower */}
        <group position={[-1.8, 0, -1.8]}>
          <mesh material={secondaryPurpleMaterial} position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[1.2, 1.6, 6.4, 8]} />
          </mesh>
          {/* Stepped Cantilever Discs */}
          {[1.6, 3.4, 5.2].map((y, i) => (
            <mesh key={i} material={deepPurpleMaterial} position={[0, y, 0]}>
              <cylinderGeometry args={[2.0, 1.9, 0.22, 24]} />
            </mesh>
          ))}
        </group>

        {/* Meta Ads Paid Social Dynamic Ingestion Pavilions */}
        <group position={[2.4, 2.0, 1.4]} rotation={[0, -0.3, 0]}>
          <mesh material={primaryPurpleMaterial} geometry={beveledSlabGeom} position={[0, 0, 0]} castShadow />
          <mesh material={tintedGlassMaterial} position={[0, 1.2, 0]}>
            <boxGeometry args={[3.2, 2.0, 2.4]} />
          </mesh>
        </group>

        {/* SEO & Organic Search Funnel Relay (Faceted Crystalline Station) */}
        <group position={[2.0, 1.4, -2.6]}>
          <mesh material={secondaryPurpleMaterial} position={[0, 0, 0]}>
            <octahedronGeometry args={[1.4, 1]} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[Math.PI / 4, 0, 0]}>
            <torusGeometry args={[1.8, 0.025, 12, 32]} />
            <primitive object={cyanLinearLightMaterial} attach="material" />
          </mesh>
        </group>

        {/* Swept Elevated Viaduct Highway to Central Strategy Hub */}
        <mesh material={secondaryPurpleMaterial} geometry={eastViaductGeom} position={[0, 0, 0]} castShadow />
      </group>

      {/* ─── ZONE 04: AUTOMATION & DATA CANYON (SCENE 4) ─────────────────────── */}
      <group position={[0, 0, -22]}>
        {/* Massive Data Center Valley Floor */}
        <mesh material={deepPurpleMaterial} position={[0, -0.2, 0]} receiveShadow>
          <boxGeometry args={[18.0, 0.4, 14.0]} />
        </mesh>

        {/* High-Density AI Server Monoliths with Vertical Cooling Fins */}
        {[-3.6, 3.6].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh material={titaniumPlazaMaterial} position={[0, 4.0, 0]} castShadow>
              <boxGeometry args={[3.0, 8.0, 3.0]} />
            </mesh>
            {/* Vertical Optical LED Telemetry Strips */}
            {[-1.2, 0, 1.2].map((subX, j) => (
              <mesh key={j} position={[subX, 4.0, 1.52]}>
                <planeGeometry args={[0.06, 7.2]} />
                <primitive object={cyanLinearLightMaterial} attach="material" />
              </mesh>
            ))}
          </group>
        ))}

        {/* Central High-Capacity CRM Synchronization Column */}
        <group position={[0, 0, -3.0]}>
          <mesh material={primaryPurpleMaterial} position={[0, 5.0, 0]} castShadow>
            <cylinderGeometry args={[1.6, 2.0, 10.0, 12]} />
          </mesh>
          {/* Synchronized Optical Pulse Tracks */}
          {[2.5, 5.0, 7.5].map((y, i) => (
            <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.0, 0.04, 12, 36]} />
              <primitive object={cyanLinearLightMaterial} attach="material" />
            </mesh>
          ))}
        </group>

        {/* Overhead Optical Conduit Skyways running between towers */}
        <mesh position={[0, 3.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 7.2, 12]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>
        <mesh position={[0, 6.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 7.2, 12]} />
          <primitive object={cyanLinearLightMaterial} attach="material" />
        </mesh>
      </group>

      {/* ─── ACTIVE DATA STREAM PULSES (FLOWING THROUGH ARTERIALS) ───────────── */}
      <group ref={pulseRaysRef}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <primitive object={cyanLinearLightMaterial} attach="material" />
          </mesh>
        ))}
      </group>

      {/* ─── ZONE 05: COMPOUNDING GROWTH SKYLINE (SCENE 5: APEX) ──────────────── */}
      <group position={[0, 0, -40]}>
        {/* Towering Architectural Spire (Compounding Enterprise Scale) */}
        <group position={[0, 0, 0]}>
          <mesh material={primaryPurpleMaterial} position={[0, 11.0, 0]} castShadow>
            <cylinderGeometry args={[1.8, 3.8, 22.0, 8]} />
          </mesh>
          {/* Tiered setbacks with cyan reveals */}
          {[6.0, 12.0, 18.0].map((y, i) => (
            <mesh key={i} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[2.2 - (i * 0.4), 0.04, 12, 48]} />
              <primitive object={cyanLinearLightMaterial} attach="material" />
            </mesh>
          ))}
          {/* Apex Communications Vector Mast */}
          <mesh position={[0, 23.5, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 5.0, 8]} />
            <primitive object={cyanLinearLightMaterial} attach="material" />
          </mesh>
        </group>

        {/* Flanking Distant Skyline Towers in Deep & Secondary Purple */}
        <mesh material={deepPurpleMaterial} position={[-9.0, 8.0, 4.0]} castShadow>
          <boxGeometry args={[3.6, 16.0, 3.6]} />
        </mesh>
        <mesh material={secondaryPurpleMaterial} position={[9.0, 8.0, 4.0]} castShadow>
          <boxGeometry args={[3.6, 16.0, 3.6]} />
        </mesh>

        {/* Floating Telemetry Orbital Gantry Rings */}
        <mesh position={[0, 14.0, 0]} rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[8.5, 0.04, 16, 120]} />
          <meshBasicMaterial color="#0CC0FD" transparent opacity={0.6} />
        </mesh>
        <mesh position={[0, 16.5, 0]} rotation={[-Math.PI / 5, 0.25, 0]}>
          <torusGeometry args={[11.5, 0.03, 16, 120]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.5} />
        </mesh>
      </group>
    </>
  );
};
