"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const KineticMonolithScene: React.FC = () => {
  const groupRef = React.useRef<THREE.Group>(null);
  const mainMonolithRef = React.useRef<THREE.Mesh>(null);
  const leftMonolithRef = React.useRef<THREE.Mesh>(null);
  const rightMonolithRef = React.useRef<THREE.Mesh>(null);

  // Materials: Obsidian Dark Chrome with high clearcoat and subtle metallic sheen
  const monolithMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#08090B"),
      emissive: new THREE.Color("#020406"),
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });
  }, []);

  // Frame animation: Slow, majestic drift and subtle pointer parallax
  useFrame((state) => {
    if (!groupRef.current) return;

    // Slow continuous drift
    const time = performance.now() * 0.001;
    groupRef.current.rotation.y = time * 0.12;

    // Subtle pointer parallax damping
    const targetX = state.pointer.x * 0.3;
    const targetY = -state.pointer.y * 0.2;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetY, 0.05);
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, -targetX * 0.5, 0.05);

    // Subtle floating breathing offsets
    if (mainMonolithRef.current) {
      mainMonolithRef.current.position.y = Math.sin(time * 0.8) * 0.08;
    }
    if (leftMonolithRef.current) {
      leftMonolithRef.current.position.y = -0.4 + Math.sin(time * 0.8 + 1) * 0.06;
    }
    if (rightMonolithRef.current) {
      rightMonolithRef.current.position.y = -0.6 + Math.sin(time * 0.8 + 2) * 0.07;
    }
  });

  return (
    <>
      {/* Lighting Rig: Cyan Primary Rim + Violet Atmospheric Backlight */}
      <ambientLight color="#08090B" intensity={2} />
      <directionalLight
        color="#0CC0FD"
        intensity={5}
        position={[4, 6, 4]}
        castShadow
      />
      <directionalLight
        color="#0CC0FD"
        intensity={2.5}
        position={[-3, 4, 3]}
      />
      <pointLight
        color="#3B0A6B"
        intensity={10}
        distance={12}
        position={[-4, -3, -3]}
      />
      <pointLight
        color="#0CC0FD"
        intensity={3}
        distance={8}
        position={[0, -2, 2]}
      />

      {/* Central Group */}
      <group ref={groupRef} position={[0, 0, 0]}>
        {/* Main Monolith (Central Tall Faceted Prism) */}
        <mesh
          ref={mainMonolithRef}
          material={monolithMaterial}
          position={[0, 0, 0]}
        >
          <cylinderGeometry args={[0.55, 0.8, 3.2, 6]} />
        </mesh>

        {/* Subordinate Flanking Monolith (Left) */}
        <mesh
          ref={leftMonolithRef}
          material={monolithMaterial}
          position={[-1.0, -0.4, -0.3]}
          rotation={[0.1, 0.4, 0.05]}
        >
          <cylinderGeometry args={[0.35, 0.5, 2.2, 6]} />
        </mesh>

        {/* Subordinate Flanking Monolith (Right) */}
        <mesh
          ref={rightMonolithRef}
          material={monolithMaterial}
          position={[0.9, -0.6, 0.2]}
          rotation={[-0.1, -0.3, -0.05]}
        >
          <cylinderGeometry args={[0.4, 0.55, 1.8, 6]} />
        </mesh>
      </group>
    </>
  );
};
