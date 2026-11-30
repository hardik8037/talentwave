"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const DigitalMatterScene: React.FC = () => {
  const meshRef = React.useRef<THREE.Mesh>(null);
  const outerRingRef = React.useRef<THREE.Mesh>(null);

  // Material: Crystalline Anisotropic Obsidian with Iridescent Highlights
  const matterMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#0A0D12"),
      emissive: new THREE.Color("#03080F"),
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
      reflectivity: 0.85,
      flatShading: true, // Crucial: crisp geometric facets, NOT a generic liquid blob
    });
  }, []);

  const ringMaterial = React.useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#15171C"),
      metalness: 0.8,
      roughness: 0.3,
      wireframe: true,
    });
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const time = performance.now() * 0.001;

    // Dual-axis continuous rotation
    meshRef.current.rotation.x = time * 0.15;
    meshRef.current.rotation.y = time * 0.2;

    // Subtle pointer parallax
    const targetX = state.pointer.x * 0.35;
    const targetY = -state.pointer.y * 0.25;
    meshRef.current.position.x = THREE.MathUtils.lerp(meshRef.current.position.x, targetX, 0.05);
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.05);

    // Subtle breathing scale
    const scale = 1 + Math.sin(time * 0.7) * 0.04;
    meshRef.current.scale.set(scale, scale, scale);

    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = -time * 0.08;
      outerRingRef.current.rotation.z = time * 0.1;
    }
  });

  return (
    <>
      {/* Lighting Rig: High-contrast Cyan and Violet Cross-Lighting */}
      <ambientLight color="#08090B" intensity={1.5} />
      <directionalLight
        color="#0CC0FD"
        intensity={6}
        position={[5, 5, 5]}
        castShadow
      />
      <directionalLight
        color="#0CC0FD"
        intensity={2}
        position={[-4, -3, 3]}
      />
      <pointLight
        color="#3B0A6B"
        intensity={14}
        distance={15}
        position={[-5, 4, -4]}
      />
      <pointLight
        color="#0CC0FD"
        intensity={4}
        distance={10}
        position={[3, -4, 2]}
      />

      {/* Main Faceted Sculptural Geometry (Parametric Knot with Crisp Polyhedral Faces) */}
      <mesh
        ref={meshRef}
        material={matterMaterial}
        position={[0, 0, 0]}
      >
        <torusKnotGeometry args={[1.1, 0.38, 64, 8, 2, 3]} />
      </mesh>

      {/* Outer Spatial Orbit Ring */}
      <mesh
        ref={outerRingRef}
        material={ringMaterial}
        position={[0, 0, 0]}
      >
        <torusGeometry args={[2.2, 0.02, 16, 64]} />
      </mesh>
    </>
  );
};
