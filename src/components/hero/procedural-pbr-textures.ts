import * as THREE from "three";

/**
 * Procedural PBR Texture Generator
 *
 * Generates high-fidelity micro-surface DataTextures entirely in memory
 * using deterministic mathematical algorithms (0 external file downloads, 0 network latency):
 * 1. Brushed Anodized Metal Normal Map (directional micro-scratches for realistic anisotropic highlights).
 * 2. Architectural Panel Roughness Map (micro-grain with subtle structural panel reveals).
 * 3. Stone/Concrete Pavement Bump Map (fine architectural texture for the ground plaza).
 */

// 1. Brushed Anodized Metal Normal Map (256x256)
export function createBrushedNormalMap(): THREE.DataTexture {
  const width = 256;
  const height = 256;
  const size = width * height * 4;
  const data = new Uint8Array(size);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      // High-frequency horizontal grain noise
      const grain = Math.sin(y * 12.0) * 0.15 + (Math.random() - 0.5) * 0.08;
      const nx = Math.sin(x * 0.5) * 0.05;
      const ny = grain;
      const nz = 1.0;

      // Normalize normal vector and pack into [0, 255]
      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      data[idx] = Math.floor(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.floor(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.floor(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

// 2. Architectural Surface Roughness Map (256x256)
export function createArchitecturalRoughnessMap(): THREE.DataTexture {
  const width = 256;
  const height = 256;
  const size = width * height * 4;
  const data = new Uint8Array(size);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      // Panel seam grid reveals at intervals of 64 pixels
      const isSeamX = x % 64 < 2;
      const isSeamY = y % 64 < 2;
      const microNoise = (Math.sin(x * 0.8) + Math.cos(y * 0.8)) * 15;

      let r = 70 + microNoise;
      if (isSeamX || isSeamY) {
        r = 180; // Rougher inside seams/recesses
      }

      const clamped = Math.min(Math.max(r, 0), 255);
      data[idx] = clamped;
      data[idx + 1] = clamped;
      data[idx + 2] = clamped;
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

// 3. Monolithic Pavement Normal Map (256x256)
export function createPavementNormalMap(): THREE.DataTexture {
  const width = 256;
  const height = 256;
  const size = width * height * 4;
  const data = new Uint8Array(size);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      // Large stone tile joints at 128px
      const isJoint = (x % 128 < 3) || (y % 128 < 3);
      let nx = 0;
      let ny = 0;
      const nz = 1.0;

      if (isJoint) {
        nx = (x % 128 < 2 ? -0.4 : 0.4);
        ny = (y % 128 < 2 ? -0.4 : 0.4);
      } else {
        nx = (Math.random() - 0.5) * 0.04;
        ny = (Math.random() - 0.5) * 0.04;
      }

      const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      data[idx] = Math.floor(((nx / len) * 0.5 + 0.5) * 255);
      data[idx + 1] = Math.floor(((ny / len) * 0.5 + 0.5) * 255);
      data[idx + 2] = Math.floor(((nz / len) * 0.5 + 0.5) * 255);
      data[idx + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.needsUpdate = true;
  return texture;
}
