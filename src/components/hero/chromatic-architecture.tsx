"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

/**
 * Chromatic Digital Architecture — Talentwave Digital 3D Hero
 *
 * Art Direction:
 * An expansive, multi-layered digital sculpture blending:
 * 1. An interlocking Iridescent Chrome central monolith with thin-film interference.
 * 2. Translucent colored glass ribbons and crystal prisms in Cobalt Blue, Electric Magenta, and Cyan.
 * 3. Stepped architectural metallic cantilevers in anodized violet.
 * 4. A warm amber/orange inner focal core providing temperature contrast.
 * 5. Floating satellite crystals and chrome droplets creating spatial depth.
 * 6. Procedural 360-degree studio environment lighting (no external asset downloads).
 */

export const ChromaticArchitectureScene: React.FC = () => {
  const rootGroupRef = React.useRef<THREE.Group>(null);
  const coreMonolithRef = React.useRef<THREE.Mesh>(null);
  const cobaltGlassRef = React.useRef<THREE.Mesh>(null);
  const magentaPrismRef = React.useRef<THREE.Mesh>(null);
  const cyanArcRef = React.useRef<THREE.Mesh>(null);
  const amberCoreRef = React.useRef<THREE.Mesh>(null);
  const cantileverGroupRef = React.useRef<THREE.Group>(null);
  const floatingOrbsRef = React.useRef<THREE.Group>(null);

  // ─── MATERIALS SETUP ─────────────────────────────────────────────────────────

  // 1. Iridescent Mirror Chrome (Thin-film rainbow interference on liquid chrome)
  const iridescentChromeMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#181B22"),
      emissive: new THREE.Color("#050810"),
      metalness: 0.98,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      reflectivity: 1.0,
      iridescence: 0.95,
      iridescenceIOR: 1.75,
      iridescenceThicknessMinimum: 220,
      iridescenceThicknessMaximum: 680,
    });
  }, []);

  // 2. Translucent Deep Cobalt Blue Glass
  const cobaltGlassMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#001A66"),
      transmission: 0.88,
      opacity: 1,
      transparent: true,
      roughness: 0.08,
      ior: 1.54,
      thickness: 2.2,
      attenuationColor: new THREE.Color("#0051FF"),
      attenuationDistance: 1.0,
      specularColor: new THREE.Color("#38CDFE"),
      clearcoat: 1.0,
    });
  }, []);

  // 3. Translucent Electric Magenta / Violet Glass
  const magentaGlassMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#3D002E"),
      transmission: 0.84,
      opacity: 1,
      transparent: true,
      roughness: 0.1,
      ior: 1.58,
      thickness: 2.5,
      attenuationColor: new THREE.Color("#FF007A"),
      attenuationDistance: 0.9,
      specularColor: new THREE.Color("#FF7AE5"),
      clearcoat: 1.0,
    });
  }, []);

  // 4. Translucent Electric Cyan Glass Ribbon
  const cyanGlassMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#002838"),
      transmission: 0.86,
      opacity: 1,
      transparent: true,
      roughness: 0.07,
      ior: 1.52,
      thickness: 1.8,
      attenuationColor: new THREE.Color("#0CC0FD"),
      attenuationDistance: 1.2,
      specularColor: new THREE.Color("#E0F7FF"),
      clearcoat: 1.0,
    });
  }, []);

  // 5. Warm Solar Amber / Orange Focal Core Material
  const amberCoreMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#FF6200"),
      emissive: new THREE.Color("#B33600"),
      emissiveIntensity: 0.8,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.6,
      iridescenceIOR: 1.4,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 400,
    });
  }, []);

  // 6. Anodized Violet Architectural Cantilever Metal
  const anodizedVioletMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#2E0854"),
      emissive: new THREE.Color("#16022B"),
      metalness: 0.85,
      roughness: 0.22,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
      reflectivity: 0.9,
    });
  }, []);

  // 7. Luminous Vector Edge / Needle Material (Cyan & Magenta)
  const cyanLineMaterial = React.useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: new THREE.Color("#0CC0FD"),
      transparent: true,
      opacity: 0.85,
    });
  }, []);

  const magentaLineMaterial = React.useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: new THREE.Color("#FF007A"),
      transparent: true,
      opacity: 0.85,
    });
  }, []);

  // ─── ANIMATION & POINTER PARALLAX ──────────────────────────────────────────
  useFrame((state) => {
    const time = performance.now() * 0.001;

    // Root subtle parallax damping with spring-like tracking
    if (rootGroupRef.current) {
      const targetRotationY = (state.pointer.x * 0.25) + (time * 0.06);
      const targetRotationX = -state.pointer.y * 0.18;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetRotationY,
        0.04
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetRotationX,
        0.04
      );
    }

    // Central Monolith organic axial rotation & float
    if (coreMonolithRef.current) {
      coreMonolithRef.current.rotation.y = time * 0.14;
      coreMonolithRef.current.position.y = Math.sin(time * 0.8) * 0.08;
    }

    // Translucent Cobalt Glass Arch counter-rotation
    if (cobaltGlassRef.current) {
      cobaltGlassRef.current.rotation.x = Math.sin(time * 0.5) * 0.15 + 0.3;
      cobaltGlassRef.current.rotation.z = time * 0.1;
      cobaltGlassRef.current.position.y = Math.cos(time * 0.7) * 0.09;
    }

    // Magenta Glass Prism slow tumble
    if (magentaPrismRef.current) {
      magentaPrismRef.current.rotation.y = -time * 0.18;
      magentaPrismRef.current.rotation.x = Math.cos(time * 0.6) * 0.2;
      magentaPrismRef.current.position.y = 0.2 + Math.sin(time * 0.9 + 1) * 0.1;
    }

    // Cyan Arc slow spatial dilation
    if (cyanArcRef.current) {
      cyanArcRef.current.rotation.z = -time * 0.12;
      cyanArcRef.current.rotation.y = Math.sin(time * 0.4) * 0.25;
    }

    // Warm Amber Core gentle pulsation
    if (amberCoreRef.current) {
      const pulseScale = 1 + Math.sin(time * 1.2) * 0.05;
      amberCoreRef.current.scale.set(pulseScale, pulseScale, pulseScale);
      amberCoreRef.current.rotation.y = time * 0.3;
    }

    // Cantilever tier breathing
    if (cantileverGroupRef.current) {
      cantileverGroupRef.current.position.y = Math.sin(time * 0.5) * 0.05;
    }

    // Floating orbital crystals drift
    if (floatingOrbsRef.current) {
      floatingOrbsRef.current.rotation.y = time * 0.08;
    }
  });

  return (
    <>
      {/* ─── PROCEDURAL STUDIO ENVIRONMENT (ZERO NETWORK FETCH) ──────────────── */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 4, -0.2, 0.5]}>
          {/* Intense colorful lightformers providing rich reflections from 360 degrees */}
          <Lightformer
            form="rect"
            intensity={8}
            color="#0CC0FD"
            position={[10, 6, -6]}
            scale={[12, 6, 1]}
            rotation-y={Math.PI / 2}
          />
          <Lightformer
            form="rect"
            intensity={9}
            color="#FF007A"
            position={[-10, 5, 4]}
            scale={[14, 8, 1]}
            rotation-y={-Math.PI / 2}
          />
          <Lightformer
            form="circle"
            intensity={6}
            color="#0051FF"
            position={[0, 10, -6]}
            scale={10}
            rotation-x={Math.PI / 2}
          />
          <Lightformer
            form="ring"
            intensity={5}
            color="#FF7A00"
            position={[4, -5, 6]}
            scale={8}
          />
          <Lightformer
            form="rect"
            intensity={4}
            color="#8B00FF"
            position={[0, 2, -10]}
            scale={[16, 6, 1]}
          />
          <Lightformer
            form="circle"
            intensity={4}
            color="#FFFFFF"
            position={[6, 8, 8]}
            scale={4}
          />
        </group>
      </Environment>

      {/* ─── LIGHTING RIG (DRAMATIC STUDIO LAYERING) ─────────────────────────── */}
      {/* Deep Violet Ambient Fill to eliminate pitch-black shadows */}
      <ambientLight color="#1A0B2E" intensity={2.2} />

      {/* Primary Key Light: Electric Cyan */}
      <directionalLight
        color="#0CC0FD"
        intensity={7}
        position={[7, 8, 6]}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      {/* Secondary Fill: Radiant Magenta */}
      <directionalLight
        color="#FF007A"
        intensity={7.5}
        position={[-7, 6, 5]}
      />

      {/* Deep Cobalt Rim / Backlight */}
      <directionalLight
        color="#0051FF"
        intensity={6}
        position={[0, 8, -8]}
      />

      {/* Warm Amber Core Point Light (nested inside the sculpture) */}
      <pointLight
        color="#FF6B00"
        intensity={14}
        distance={7}
        position={[0.2, 0.1, 0.6]}
      />

      {/* Cyan Floor Uplight */}
      <pointLight
        color="#0CC0FD"
        intensity={8}
        distance={9}
        position={[-2, -3, 3]}
      />

      {/* Electric Violet Atmospheric Light */}
      <pointLight
        color="#9D00FF"
        intensity={10}
        distance={10}
        position={[3, 2, -2]}
      />

      {/* ─── SCULPTURAL COMPOSITION ROOT ────────────────────────────────────── */}
      <group ref={rootGroupRef} position={[0.2, 0.1, 0]}>

        {/* 1. CENTRAL MONOLITH: Faceted Iridescent Chrome Core */}
        <mesh
          ref={coreMonolithRef}
          material={iridescentChromeMaterial}
          position={[0, 0, 0]}
          castShadow
          receiveShadow
        >
          {/* Tapered hexagonal prism with crisp bevelled facets */}
          <cylinderGeometry args={[0.7, 1.1, 3.6, 6]} />
        </mesh>

        {/* 2. TRANSLUCENT COBALT GLASS ARCH: Interlocking Spatial Torus */}
        <mesh
          ref={cobaltGlassRef}
          material={cobaltGlassMaterial}
          position={[-0.4, 0.2, 0.3]}
          rotation={[0.4, 0.2, -0.3]}
        >
          <torusGeometry args={[1.55, 0.32, 32, 64]} />
        </mesh>

        {/* 3. TRANSLUCENT MAGENTA GLASS PRISM: Intersecting Vertical Crystal */}
        <mesh
          ref={magentaPrismRef}
          material={magentaGlassMaterial}
          position={[1.1, 0.4, -0.4]}
          rotation={[0.2, 0.5, 0.3]}
          scale={[0.85, 1.25, 0.85]}
        >
          <octahedronGeometry args={[1.1, 0]} />
        </mesh>

        {/* 4. TRANSLUCENT CYAN GLASS ARC: High-Elevation Curved Segment */}
        <mesh
          ref={cyanArcRef}
          material={cyanGlassMaterial}
          position={[-0.8, -0.3, -0.5]}
          rotation={[-0.5, 0.4, 0.8]}
        >
          <torusGeometry args={[1.7, 0.22, 24, 48, Math.PI * 1.2]} />
        </mesh>

        {/* 5. WARM AMBER / ORANGE CORE: Luminous Temperature Contrast */}
        <mesh
          ref={amberCoreRef}
          material={amberCoreMaterial}
          position={[0.2, 0.05, 0.55]}
        >
          <dodecahedronGeometry args={[0.55, 0]} />
        </mesh>

        {/* 6. ARCHITECTURAL CANTILEVERS & METALLIC DISCS (GROUNDING ELEMENTS) */}
        <group ref={cantileverGroupRef} position={[0, -1.2, 0]}>
          {/* Base Cantilever Plinth in Anodized Violet */}
          <mesh
            material={anodizedVioletMaterial}
            position={[0, -0.6, 0]}
            receiveShadow
          >
            <cylinderGeometry args={[2.5, 2.7, 0.22, 36]} />
          </mesh>

          {/* Stepped Floating Cantilever Slab with Cyan Vector Edge */}
          <group position={[-0.5, -0.15, 0.2]} rotation={[0, 0.3, 0]}>
            <mesh material={anodizedVioletMaterial}>
              <boxGeometry args={[2.6, 0.18, 1.5]} />
            </mesh>
            <lineSegments material={cyanLineMaterial}>
              <edgesGeometry args={[new THREE.BoxGeometry(2.6, 0.18, 1.5)]} />
            </lineSegments>
          </group>

          {/* Transverse Cross-Tier Slab with Magenta Vector Edge */}
          <group position={[0.6, 0.25, -0.3]} rotation={[0, -0.45, 0]}>
            <mesh material={anodizedVioletMaterial}>
              <boxGeometry args={[1.9, 0.16, 1.3]} />
            </mesh>
            <lineSegments material={magentaLineMaterial}>
              <edgesGeometry args={[new THREE.BoxGeometry(1.9, 0.16, 1.3)]} />
            </lineSegments>
          </group>
        </group>

        {/* 7. LUMINOUS VECTOR ACCENT RODS (Vibrant Vertical Needles) */}
        <group position={[0, 0, 0]}>
          {/* Cyan Light Needle */}
          <mesh position={[-1.7, 0.5, 0.4]}>
            <cylinderGeometry args={[0.025, 0.025, 3.4, 16]} />
            <meshBasicMaterial color="#0CC0FD" />
          </mesh>
          {/* Magenta Light Needle */}
          <mesh position={[1.8, -0.2, 0.6]}>
            <cylinderGeometry args={[0.022, 0.022, 2.8, 16]} />
            <meshBasicMaterial color="#FF007A" />
          </mesh>
          {/* Amber Accent Needle */}
          <mesh position={[0.7, 1.2, -0.8]}>
            <cylinderGeometry args={[0.018, 0.018, 2.0, 16]} />
            <meshBasicMaterial color="#FF7A00" />
          </mesh>
        </group>

        {/* 8. FOREGROUND & BACKGROUND FLOATING CRYSTALS (SPATIAL DEPTH) */}
        <group ref={floatingOrbsRef}>
          {/* Floating Refractive Cobalt Gem (Foreground Left) */}
          <mesh
            material={cobaltGlassMaterial}
            position={[-2.2, 1.3, 1.1]}
            rotation={[0.3, 0.8, 0.2]}
            scale={0.38}
          >
            <icosahedronGeometry args={[1, 0]} />
          </mesh>

          {/* Floating Iridescent Chrome Droplet (Foreground Right) */}
          <mesh
            material={iridescentChromeMaterial}
            position={[2.3, -0.6, 1.3]}
            rotation={[0.5, 0.2, 0.7]}
            scale={0.42}
          >
            <sphereGeometry args={[1, 32, 32]} />
          </mesh>

          {/* Floating Magenta Gem (Midground Top Right) */}
          <mesh
            material={magentaGlassMaterial}
            position={[1.7, 1.8, -0.5]}
            rotation={[0.9, 0.3, 0.4]}
            scale={0.32}
          >
            <octahedronGeometry args={[1, 0]} />
          </mesh>

          {/* Floating Amber Prism (Background Left) */}
          <mesh
            material={amberCoreMaterial}
            position={[-1.9, -0.9, -1.0]}
            rotation={[0.2, 0.5, 0.9]}
            scale={0.28}
          >
            <dodecahedronGeometry args={[1, 0]} />
          </mesh>

          {/* Floating Thin Orbit Wireframe Ring */}
          <mesh
            position={[0, 0.3, 0]}
            rotation={[Math.PI / 3, Math.PI / 6, 0]}
          >
            <torusGeometry args={[2.7, 0.012, 16, 100]} />
            <meshBasicMaterial color="#0CC0FD" transparent opacity={0.4} />
          </mesh>
        </group>

      </group>

      {/* ─── CONTACT SHADOW (PHYSICAL STUDIO GROUNDING) ─────────────────────── */}
      <ContactShadows
        position={[0.2, -2.4, 0]}
        opacity={0.7}
        scale={16}
        blur={2.4}
        far={4.5}
        resolution={256}
        color="#020308"
      />
    </>
  );
};
