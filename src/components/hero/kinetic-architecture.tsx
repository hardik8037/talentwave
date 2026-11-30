"use client";

import * as React from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export const KineticArchitectureScene: React.FC = () => {
  const rootGroupRef = React.useRef<THREE.Group>(null);
  const tier1Ref = React.useRef<THREE.Group>(null);
  const tier2Ref = React.useRef<THREE.Group>(null);
  const tier3Ref = React.useRef<THREE.Group>(null);
  const tier4Ref = React.useRef<THREE.Group>(null);

  // Material: Matte Architectural Graphite & Precision Edge Lines
  const slabMaterial = React.useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#15171C"),
      metalness: 0.7,
      roughness: 0.28,
      clearcoat: 0.4,
      clearcoatRoughness: 0.2,
    });
  }, []);

  const edgeMaterial = React.useMemo(() => {
    return new THREE.LineBasicMaterial({
      color: new THREE.Color("#0CC0FD"),
      transparent: true,
      opacity: 0.7,
    });
  }, []);

  // Frame animation: Interlocking mechanical translation with calculated phase shifts
  useFrame((state) => {
    if (!rootGroupRef.current) return;

    const time = performance.now() * 0.001;

    // Subtle global rotation
    rootGroupRef.current.rotation.y = time * 0.08;

    // Pointer parallax
    const targetX = state.pointer.x * 0.25;
    const targetY = -state.pointer.y * 0.15;
    rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(rootGroupRef.current.rotation.x, targetY, 0.04);
    rootGroupRef.current.rotation.z = THREE.MathUtils.lerp(rootGroupRef.current.rotation.z, -targetX * 0.3, 0.04);

    // Mechanical breathing of interlocking tiers
    if (tier1Ref.current) {
      tier1Ref.current.position.y = Math.sin(time * 0.9) * 0.15;
      tier1Ref.current.position.x = Math.cos(time * 0.9) * 0.08;
    }
    if (tier2Ref.current) {
      tier2Ref.current.position.y = -0.5 + Math.sin(time * 0.9 + 1.2) * 0.12;
      tier2Ref.current.position.z = Math.cos(time * 0.9 + 1.2) * 0.1;
    }
    if (tier3Ref.current) {
      tier3Ref.current.position.y = 0.6 + Math.sin(time * 0.9 + 2.4) * 0.14;
      tier3Ref.current.position.x = -Math.cos(time * 0.9 + 2.4) * 0.08;
    }
    if (tier4Ref.current) {
      tier4Ref.current.position.y = -1.1 + Math.sin(time * 0.9 + 3.6) * 0.1;
    }
  });

  return (
    <>
      {/* Lighting Rig: High-contrast directional with deep shadows */}
      <ambientLight color="#08090B" intensity={1.8} />
      <directionalLight
        color="#0CC0FD"
        intensity={6}
        position={[6, 8, 4]}
        castShadow
      />
      <directionalLight
        color="#38CDFE"
        intensity={2}
        position={[-5, 4, 2]}
      />
      <pointLight
        color="#3B0A6B"
        intensity={12}
        distance={14}
        position={[-3, -4, -4]}
      />

      {/* Root Assembly */}
      <group ref={rootGroupRef} position={[0, 0, 0]}>
        {/* Tier 1: Primary Horizontal Cantilever Slab */}
        <group ref={tier1Ref} position={[0, 0, 0]}>
          <mesh material={slabMaterial}>
            <boxGeometry args={[2.4, 0.4, 1.6]} />
          </mesh>
          <lineSegments material={edgeMaterial}>
            <edgesGeometry args={[new THREE.BoxGeometry(2.4, 0.4, 1.6)]} />
          </lineSegments>
        </group>

        {/* Tier 2: Transverse Cross-Block */}
        <group ref={tier2Ref} position={[0.4, -0.5, 0.2]}>
          <mesh material={slabMaterial}>
            <boxGeometry args={[1.4, 0.45, 2.2]} />
          </mesh>
          <lineSegments material={edgeMaterial}>
            <edgesGeometry args={[new THREE.BoxGeometry(1.4, 0.45, 2.2)]} />
          </lineSegments>
        </group>

        {/* Tier 3: Elevated Crown Structure */}
        <group ref={tier3Ref} position={[-0.3, 0.6, -0.2]}>
          <mesh material={slabMaterial}>
            <boxGeometry args={[1.6, 0.35, 1.2]} />
          </mesh>
          <lineSegments material={edgeMaterial}>
            <edgesGeometry args={[new THREE.BoxGeometry(1.6, 0.35, 1.2)]} />
          </lineSegments>
        </group>

        {/* Tier 4: Foundation Anchor */}
        <group ref={tier4Ref} position={[0, -1.1, 0]}>
          <mesh material={slabMaterial}>
            <boxGeometry args={[2.8, 0.3, 2.0]} />
          </mesh>
          <lineSegments material={edgeMaterial}>
            <edgesGeometry args={[new THREE.BoxGeometry(2.8, 0.3, 2.0)]} />
          </lineSegments>
        </group>
      </group>
    </>
  );
};
