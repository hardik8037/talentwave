"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface OrganicSculptureProps {
  scrollProgress?: number; // 0.0 to 1.0 driving the volumetric smoke blast & stages
  scrollProgressRef?: React.RefObject<number>;
}

// ─── PROCEDURAL STUDIO ENVIRONMENT MAP ────────────────────────────────────────

function createStudioEnvironmentTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = "#040608";
  ctx.fillRect(0, 0, 1024, 512);

  // 1. Top Overhead Softbox (Crisp Specular Highlights on Chrome & Crystalline Surfaces)
  const topSoftbox = ctx.createLinearGradient(0, 0, 0, 220);
  topSoftbox.addColorStop(0, "rgba(255, 255, 255, 1.0)");
  topSoftbox.addColorStop(0.25, "rgba(240, 248, 255, 0.95)");
  topSoftbox.addColorStop(0.55, "rgba(160, 190, 215, 0.35)");
  topSoftbox.addColorStop(1, "rgba(4, 6, 8, 0)");
  ctx.fillStyle = topSoftbox;
  ctx.fillRect(100, 0, 824, 220);

  // 2. Left Lateral Key Light: Electric Cyan Softbox (#0CC0FD / #BAE6FD)
  const leftSoftbox = ctx.createRadialGradient(170, 240, 15, 170, 240, 240);
  leftSoftbox.addColorStop(0, "rgba(255, 255, 255, 1.0)");
  leftSoftbox.addColorStop(0.25, "rgba(12, 192, 253, 0.92)");
  leftSoftbox.addColorStop(0.6, "rgba(8, 126, 170, 0.45)");
  leftSoftbox.addColorStop(1, "rgba(4, 6, 8, 0)");
  ctx.fillStyle = leftSoftbox;
  ctx.fillRect(0, 50, 440, 360);

  // 3. Right Lateral Fill Light: Deep Cyan & Secondary Blue (#176B91 / #06445F)
  const rightSoftbox = ctx.createRadialGradient(854, 240, 15, 854, 240, 240);
  rightSoftbox.addColorStop(0, "rgba(255, 255, 255, 1.0)");
  rightSoftbox.addColorStop(0.25, "rgba(23, 107, 145, 0.92)");
  rightSoftbox.addColorStop(0.6, "rgba(6, 68, 95, 0.45)");
  rightSoftbox.addColorStop(1, "rgba(4, 6, 8, 0)");
  ctx.fillStyle = rightSoftbox;
  ctx.fillRect(584, 50, 440, 360);

  // 4. Center Front Specular Glint (Razor-sharp focal reflection)
  const frontGlint = ctx.createRadialGradient(512, 200, 8, 512, 200, 140);
  frontGlint.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  frontGlint.addColorStop(0.35, "rgba(186, 230, 253, 0.50)");
  frontGlint.addColorStop(1, "rgba(4, 6, 8, 0)");
  ctx.fillStyle = frontGlint;
  ctx.fillRect(340, 100, 344, 200);

  // 5. Bottom Cyan Bounce (#0CC0FD)
  const bottomCyan = ctx.createRadialGradient(512, 512, 10, 512, 512, 200);
  bottomCyan.addColorStop(0, "rgba(12, 192, 253, 0.85)");
  bottomCyan.addColorStop(0.35, "rgba(8, 126, 170, 0.30)");
  bottomCyan.addColorStop(1, "rgba(4, 6, 8, 0)");
  ctx.fillStyle = bottomCyan;
  ctx.fillRect(240, 320, 544, 192);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}

let cachedStudioEnvTexture: THREE.CanvasTexture | null = null;
function getStudioEnvironmentTexture(): THREE.CanvasTexture {
  if (!cachedStudioEnvTexture) {
    cachedStudioEnvTexture = createStudioEnvironmentTexture();
  }
  return cachedStudioEnvTexture;
}

// ─── PROCEDURAL SOFT NEBULA GLOW TEXTURE ───────────────────────────────────────

function createRadialGlowTexture(
  colorInner: string,
  colorMid: string,
  colorOuter: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, colorInner);
  grad.addColorStop(0.35, colorMid);
  grad.addColorStop(0.7, colorOuter);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

// ─── HIGH-PERFORMANCE SEAMLESS 2D PERLIN-WORLEY CLOUD TEXTURE ─────────────────
// Precomputed 256x256 4-channel texture for 60+ FPS hardware-accelerated volumetric clouds
// Channel R: Perlin-Worley cellular cloud billow lobes (cauliflower cumulus structure)
// Channel G & B: Divergence-free curl displacement vectors (twisting, eddy turbulence)
// Channel A: Fine fibrous wisps & feathering detail

function createSeamlessNoiseTexture(size = 256): THREE.DataTexture {
  const P = new Uint8Array(512);
  for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.sin(i * 12.9898) * 43758.5453) & 255;
    const temp = P[i];
    P[i] = P[j];
    P[j] = temp;
  }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];

  function grad(hash: number, x: number, y: number): number {
    const h = hash & 3;
    const u = h < 2 ? x : y;
    const v = h < 2 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  function perlin2d(x: number, y: number, period: number): number {
    const xi = Math.floor(x) % period;
    const yi = Math.floor(y) % period;
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);

    const aa = P[P[xi] + yi];
    const ab = P[P[xi] + ((yi + 1) % period)];
    const ba = P[P[((xi + 1) % period)] + yi];
    const bb = P[P[((xi + 1) % period)] + ((yi + 1) % period)];

    const x1 = (1 - u) * grad(aa, xf, yf) + u * grad(ba, xf - 1, yf);
    const x2 = (1 - u) * grad(ab, xf, yf - 1) + u * grad(bb, xf - 1, yf - 1);
    return (1 - v) * x1 + v * x2;
  }

  // Seamless Worley (cellular) noise for billow / cauliflower lobes
  const cellGrid = 5;
  const cellPoints: { x: number; y: number }[] = [];
  for (let cy = 0; cy < cellGrid; cy++) {
    for (let cx = 0; cx < cellGrid; cx++) {
      const h = (((cx * 37 + cy * 17) ^ 101) % 1000) / 1000;
      const h2 = (((cx * 73 + cy * 53) ^ 233) % 1000) / 1000;
      cellPoints.push({
        x: (cx + 0.20 + h * 0.60) / cellGrid,
        y: (cy + 0.20 + h2 * 0.60) / cellGrid,
      });
    }
  }

  function worley2d(u: number, v: number): number {
    let minDistSq = 1.0;
    const cellU = Math.floor(u * cellGrid);
    const cellV = Math.floor(v * cellGrid);

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ncx = (cellU + dx + cellGrid) % cellGrid;
        const ncy = (cellV + dy + cellGrid) % cellGrid;
        const p = cellPoints[ncy * cellGrid + ncx];

        let px = p.x + dx / cellGrid;
        let py = p.y + dy / cellGrid;
        if (dx === -1 && cellU === 0) px -= 1.0;
        if (dx === 1 && cellU === cellGrid - 1) px += 1.0;
        if (dy === -1 && cellV === 0) py -= 1.0;
        if (dy === 1 && cellV === cellGrid - 1) py += 1.0;

        const ddx = (u - px) * cellGrid;
        const ddy = (v - py) * cellGrid;
        const distSq = ddx * ddx + ddy * ddy;
        if (distSq < minDistSq) minDistSq = distSq;
      }
    }
    return Math.min(Math.sqrt(minDistSq), 1.0);
  }

  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const fy = y / size;
    for (let x = 0; x < size; x++) {
      const fx = x / size;
      const idx = (y * size + x) * 4;

      // Soft natural frequencies (no high-frequency fingerprint artifacts)
      const p1 = perlin2d(fx * 2, fy * 2, 2);
      const p2 = perlin2d(fx * 4, fy * 4, 4);
      const p3 = perlin2d(fx * 8, fy * 8, 8);
      const p4 = perlin2d(fx * 16, fy * 16, 16);

      const perlin = p1 * 0.50 + p2 * 0.32 + p3 * 0.18 + 0.5;
      const worley = 1.0 - worley2d(fx, fy); // 1.0 at cell centers (puffy cauliflower lobes)

      // Channel R: Combined Perlin-Worley cloud billow
      const billow = Math.min(Math.max((perlin * 0.58 + worley * 0.42) * 255, 0), 255);

      // Channel G & B: Divergence-free curl vectors for natural twisting
      const curlX = Math.min(Math.max((p2 * 0.70 + p3 * 0.30 + 0.5) * 255, 0), 255);
      const curlY = Math.min(Math.max((p3 * 0.70 + p4 * 0.30 + 0.5) * 255, 0), 255);

      // Channel A: Fine wispy feathering detail
      const wisps = Math.min(Math.max((p3 * 0.6 + p4 * 0.4 + 0.5) * 255, 0), 255);

      data[idx] = billow;
      data[idx + 1] = curlX;
      data[idx + 2] = curlY;
      data[idx + 3] = wisps;
    }
  }

  const texture = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

let cachedNoiseTexture: THREE.DataTexture | null = null;
function getSeamlessNoiseTexture(): THREE.DataTexture {
  if (!cachedNoiseTexture) {
    cachedNoiseTexture = createSeamlessNoiseTexture(256);
  }
  return cachedNoiseTexture;
}

// ─── VOLUMETRIC PURPLE SMOKE & BILLOWING FEATHERED PLUMES SHADER ───────────────
// Soft, dense, organic billowing volumes radiating outward with 3D spatial depth

const smokeVertexShader = `
  uniform float uTime;
  uniform float uScrollProgress;

  attribute vec3 aPuffDirection; // 3D unit ray along which smoke billows
  attribute vec4 aPuffParams;    // x: blastDist, y: rBase, z: maxScale, w: velocityRatio
  attribute vec2 aPuffSeed;      // Random noise seed
  attribute float aPuffLayer;    // 0: core cloud, 1: feathery radial plumes, 2: outer wisps
  attribute vec2 aPlumeShape;    // x: radialStretch, y: widthRatio

  varying vec2 vUv;
  varying vec2 vPuffSeed;
  varying float vBlast;
  varying float vPuffLayer;
  varying float vDistFromCenter;
  varying float vViewZ;

  void main() {
    vUv = uv;
    vPuffSeed = aPuffSeed;
    vPuffLayer = aPuffLayer;

    // IMMEDIATE BLAST PROGRESSION ON FIRST SCROLL:
    float blast = smoothstep(0.005, 0.60, uScrollProgress);
    vBlast = blast;

    float blastDist = aPuffParams.x;
    float rBase = aPuffParams.y;
    float maxScale = aPuffParams.z;
    float velocityRatio = aPuffParams.w; // 0.78 to 1.35 non-uniform speed

    // 1. NON-CIRCULAR RADIAL EXPANSION IN 3D SPACE:
    // Natural Dispersal (0.65 to 1.00):
    // In Stage 5, the smoke expands widely outward across the canvas, opening the center corridor
    float dispersal = smoothstep(0.65, 1.0, uScrollProgress);
    float radialDispersal = blastDist * 0.85 * dispersal;
    // Core puffs also diffuse outwards during dispersal so they do not cluster into a dense core
    float coreDispersal = aPuffLayer < 0.5 ? dispersal * 1.5 : 0.0;

    float curRadius = mix(rBase, rBase + blastDist * velocityRatio + radialDispersal + coreDispersal, pow(blast, 0.85));

    // Multi-scale 3D curl turbulence (natural organic eddies, NO circular vortex rotation!)
    vec3 curlTurbulence = vec3(
      sin(aPuffSeed.x * 9.0 + uScrollProgress * 3.2) * cos(aPuffSeed.y * 7.0 + uScrollProgress * 2.0),
      cos(aPuffSeed.y * 11.0 + uScrollProgress * 3.0) * sin(aPuffSeed.x * 8.0 + uScrollProgress * 2.4),
      sin((aPuffSeed.x + aPuffSeed.y) * 6.0 + uScrollProgress * 2.6)
    ) * (0.22 * blast + 0.15 * dispersal);

    // Initial shockwave velocity surge on first scroll
    float surge = sin(smoothstep(0.01, 0.42, uScrollProgress) * 3.14159) * 0.22;

    vec3 puffCenter = aPuffDirection * (curRadius + surge) + curlTurbulence;
    vDistFromCenter = length(puffCenter);

    // 2. Volumetric scale expansion: clouds billow and grow into massive soft volumes
    float baseScale = mix(0.35, maxScale, pow(blast, 0.65));
    // As puffs disperse outward, they become wider and softer
    float scale = baseScale * (1.0 + dispersal * 0.60) * (1.0 + 0.04 * sin(uScrollProgress * 3.0 + aPuffSeed.x * 6.28));

    // 3. RADIAL FEATHERED PLUME ALIGNMENT IN VIEW-SPACE:
    // Puffs project from origin along 3D ray, creating the expansive radial powder blast
    vec4 mvCenter = modelViewMatrix * vec4(puffCenter, 1.0);
    vViewZ = mvCenter.z;

    vec2 dir2D = mvCenter.xy;
    float dLen = length(dir2D);
    vec2 radialDir = dLen > 0.001 ? dir2D / dLen : vec2(0.0, 1.0);
    vec2 perpDir = vec2(-radialDir.y, radialDir.x);

    vec2 rotatedOffset;
    if (aPuffLayer < 0.5) {
      // Core puffs: isotropic soft cloud (static random orientation, cushioning nucleus)
      float staticAngle = aPuffSeed.x * 6.28;
      float ct = cos(staticAngle);
      float st = sin(staticAngle);
      rotatedOffset = vec2(
        position.x * ct - position.y * st,
        position.x * st + position.y * ct
      ) * scale;
    } else {
      // Radial feathery plumes: oriented along radial expansion ray with soft, wide billowing proportions
      float radialStretch = mix(1.0, aPlumeShape.x, blast);
      float widthFactor = mix(1.0, aPlumeShape.y, blast);
      rotatedOffset = (perpDir * (position.x * widthFactor) + radialDir * (position.y * radialStretch)) * scale;
    }

    vec4 mvPosition = mvCenter + vec4(rotatedOffset, 0.0, 0.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const smokeFragmentShader = `
  uniform sampler2D uNoiseTexture;
  uniform float uTime;
  uniform float uScrollProgress;
  uniform vec3 uColorCore;      // Luminous electric cyan-white #BAE6FD
  uniform vec3 uColorCyan;      // Primary electric cyan #0CC0FD
  uniform vec3 uColorDeepCyan;  // Deep cyan #087EAA
  uniform vec3 uColorSecBlue;   // Secondary blue #176B91
  uniform vec3 uColorDarkTeal;  // Dark teal #06445F

  varying vec2 vUv;
  varying vec2 vPuffSeed;
  varying float vBlast;
  varying float vPuffLayer;
  varying float vDistFromCenter;
  varying float vViewZ;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float dist = length(p);
    // Universal circular bounds: guarantees ZERO rectangular edges across all layers!
    if (dist > 1.0) discard;

    // 1. MULTI-SCALE NOISE & BILLOW SAMPLING:
    vec2 noiseUv = p * 0.38 + vPuffSeed * 2.5 + vec2(uTime * 0.005, 0.0);
    vec4 curlSample = texture2D(uNoiseTexture, noiseUv);
    vec2 curlWarp = (curlSample.gb - 0.5) * 0.36;

    // Sample detailed billowing cloud density with domain warping
    vec4 cloudSample = texture2D(uNoiseTexture, noiseUv * 1.4 + curlWarp);
    float billow = cloudSample.r; // Perlin-Worley cauliflower cloud lobes
    float wisps = cloudSample.a;  // Fine micro-feathering

    // 2. SOFT, IRREGULAR, FEATHERED CLOUD CONTOUR (NO RECTANGULAR EDGES!):
    // Displace the circular distance with the billow lobes and wisps
    float noisyRadius = dist + (billow - 0.5) * 0.42 - wisps * 0.18;
    float edgeEnvelope = smoothstep(0.92, 0.08, noisyRadius);
    if (edgeEnvelope <= 0.005) discard;

    // Density calculation: dense core falling off towards billowing perimeter
    float coreDensity = (billow * 0.65 + wisps * 0.35) * edgeEnvelope;

    // Physical Beer-Lambert optical depth for soft, overlapping, volumetric layers:
    // Core (layer 0): ultra-dense luminous volume (3.6)
    // Mid (layer 1): dense billowing cloud bodies (2.6)
    // Outer (layer 2): translucent wispy feathering (1.8)
    float opticalMult = vPuffLayer < 0.5 ? 3.6 : (vPuffLayer < 1.5 ? 2.6 : 1.8);
    float opticalDepth = coreDensity * opticalMult;
    float puffAlpha = 1.0 - exp(-opticalDepth);

    // Scroll modulation: smooth, responsive eruption on first scroll, stays dense through blast
    float scrollActivation = smoothstep(0.005, 0.08, uScrollProgress);
    float baseOpacity = mix(0.18, 0.95, scrollActivation);

    // Stage 5 Dispersal: Volumetric smoke expands into an atmospheric billowing nebula that remains visible and luminous
    float dispersalFade = mix(1.0, 0.90, smoothstep(0.70, 1.0, uScrollProgress));

    float finalAlpha = puffAlpha * baseOpacity * dispersalFade;
    if (finalAlpha < 0.004) discard;

    // 3. 3D VOLUMETRIC LIGHTING & DEPTH SHADING:
    vec3 normal = normalize(vec3(-p.x * 0.70 + curlWarp.x * 1.1, -p.y * 0.70 + curlWarp.y * 1.1, 0.70 + billow * 0.45));

    // Studio Key Light (directional from upper left)
    vec3 keyLightDir = normalize(vec3(-0.35, 0.75, 0.55));
    float keyDiff = clamp(dot(normal, keyLightDir) * 0.5 + 0.5, 0.0, 1.0);

    // Electric Cyan Rim Light (grazing reflection on outer fringes)
    float rimFactor = pow(1.0 - clamp(dot(normal, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.2);

    // 4. ELECTRIC CYAN & DEEP BLUE VOLUMETRIC PALETTE:
    vec3 cCore = vec3(0.25, 0.82, 0.99);     // Vibrant electric cyan #0CC0FD (contrast against text)
    vec3 cCyan = vec3(0.047, 0.753, 0.992); // Primary brand electric cyan #0CC0FD
    vec3 cDeepCyan = vec3(0.031, 0.494, 0.667); // Deep cyan #087EAA
    vec3 cSecBlue = vec3(0.090, 0.420, 0.569);  // Secondary blue #176B91
    vec3 cDarkTeal = vec3(0.024, 0.267, 0.373); // Dark teal #06445F
    vec3 cShadow = vec3(0.012, 0.065, 0.095);   // Deep nocturnal shadow #08090B

    // Volumetric color grading:
    // Base cloud body combines deep cyan and secondary blue
    vec3 smokeColor = mix(cSecBlue, cDeepCyan, keyDiff);
    // Upper diffuse key brings out rich electric cyan
    smokeColor = mix(smokeColor, cCyan, pow(keyDiff, 1.3) * 0.88);

    // During dispersal (0.70 - 0.98), the ultra-bright core gently softens into electric cyan and deep cyan
    float coreDim = 1.0 - smoothstep(0.70, 0.98, uScrollProgress) * 0.72;
    smokeColor = mix(smokeColor, cCore, pow(billow, 1.7) * keyDiff * 0.82 * coreDim);

    // Deep crevice shadows & distance falloff towards dark teal & nocturnal shadow
    float normDist = clamp(vDistFromCenter / 3.4, 0.0, 1.0);
    if (normDist > 0.35) {
      smokeColor = mix(smokeColor, cDarkTeal, smoothstep(0.35, 0.75, normDist) * (1.0 - keyDiff * 0.45));
      smokeColor = mix(smokeColor, cShadow, smoothstep(0.70, 1.0, normDist) * 0.75);
    }

    // Electric cyan grazing rim on outer plumes and wisps
    if (vPuffLayer > 0.8) {
      smokeColor += cCyan * rimFactor * wisps * 0.45;
    }

    // Boost radiance during blast expansion
    smokeColor *= mix(1.10, 1.35, vBlast);

    gl_FragColor = vec4(smokeColor, finalAlpha);
  }
`;

// ─── PROCEDURAL SMOKE PUFF INSTANCES GENERATOR (160 PUFFS, 3D SPATIAL DEPTH) ───

function createSmokePuffGeometry(count: number = 160): THREE.InstancedBufferGeometry {
  const baseGeom = new THREE.PlaneGeometry(1, 1, 1, 1);
  const instancedGeom = new THREE.InstancedBufferGeometry();

  instancedGeom.index = baseGeom.index;
  instancedGeom.attributes.position = baseGeom.attributes.position;
  instancedGeom.attributes.uv = baseGeom.attributes.uv;

  const directions = new Float32Array(count * 3);
  const params = new Float32Array(count * 4); // blastDist, rBase, maxScale, velocityRatio
  const seeds = new Float32Array(count * 2);
  const layers = new Float32Array(count);     // 0: core, 1: feathery radial plumes, 2: outer wisps
  const shapes = new Float32Array(count * 2); // radialStretch, widthRatio

  for (let i = 0; i < count; i++) {
    // 360-degree radial distribution with 3D spatial elevation (-40 to +40 deg)
    const phi = (i * 2.399963) % (Math.PI * 2);
    const theta = Math.asin(Math.sin(i * 11.234) * 0.60);

    const dirX = Math.cos(phi) * Math.cos(theta);
    const dirY = Math.sin(phi) * Math.cos(theta);
    const dirZ = Math.sin(theta);

    directions[i * 3] = dirX;
    directions[i * 3 + 1] = dirY;
    directions[i * 3 + 2] = dirZ;

    // Layer distribution:
    // 35 Core (0..34): dense luminous lavender volume around nucleus (r <= 0.35)
    // 75 Feathery Radial Plumes (35..109): organic powder fingers bursting outward
    // 50 Outer Wispy Tendrils (110..159): feathered cloud fringes reaching outward
    const layer = i < 35 ? 0 : i < 110 ? 1 : 2;
    layers[i] = layer;

    let blastDist: number;
    let rBase: number;
    let maxScale: number;
    let velocityRatio: number;
    let radialStretch: number;
    let widthRatio: number;

    if (layer === 0) {
      // Core: stays concentrated in center!
      rBase = 0.05 + (i % 8) * 0.03;
      blastDist = 0.12 + (i % 6) * 0.04;
      maxScale = 1.5 + Math.abs(Math.sin(i * 2.34)) * 0.4;
      velocityRatio = 0.85 + (i % 3) * 0.1;
      radialStretch = 1.0;
      widthRatio = 1.0;
    } else if (layer === 1) {
      // Feathery Radial Plumes: explosive plumes bursting out 1.2 to 2.4 units with speed variation
      rBase = 0.15 + (i % 10) * 0.04;
      blastDist = 1.2 + Math.abs(Math.sin(i * 5.67)) * 1.1;
      maxScale = 1.3 + Math.abs(Math.cos(i * 4.32)) * 0.6;
      velocityRatio = 0.80 + (i % 7) * 0.08; // non-uniform speed: 0.80 to 1.28
      radialStretch = 1.7 + Math.abs(Math.sin(i * 7.12)) * 0.6; // Soft elongated plume (1.7 to 2.3, NOT a needle!)
      widthRatio = 0.85 + (i % 4) * 0.08;
    } else {
      // Outer Wispy Tendrils: feathered cloud fringes reaching out to 2.2 - 3.6 units
      rBase = 0.25 + (i % 12) * 0.04;
      blastDist = 2.0 + Math.abs(Math.sin(i * 8.91)) * 1.4;
      maxScale = 1.0 + Math.abs(Math.cos(i * 6.54)) * 0.5;
      velocityRatio = 0.92 + (i % 5) * 0.09;
      radialStretch = 2.1 + Math.abs(Math.sin(i * 9.43)) * 0.6;
      widthRatio = 0.70 + (i % 3) * 0.08;
    }

    params[i * 4] = blastDist;
    params[i * 4 + 1] = rBase;
    params[i * 4 + 2] = maxScale;
    params[i * 4 + 3] = velocityRatio;

    seeds[i * 2] = (i * 1.618033) % 1.0;
    seeds[i * 2 + 1] = (i * 2.718281) % 1.0;

    shapes[i * 2] = radialStretch;
    shapes[i * 2 + 1] = widthRatio;
  }

  instancedGeom.setAttribute("aPuffDirection", new THREE.InstancedBufferAttribute(directions, 3));
  instancedGeom.setAttribute("aPuffParams", new THREE.InstancedBufferAttribute(params, 4));
  instancedGeom.setAttribute("aPuffSeed", new THREE.InstancedBufferAttribute(seeds, 2));
  instancedGeom.setAttribute("aPuffLayer", new THREE.InstancedBufferAttribute(layers, 1));
  instancedGeom.setAttribute("aPlumeShape", new THREE.InstancedBufferAttribute(shapes, 2));

  instancedGeom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 20.0);

  return instancedGeom;
}

// ─── SCULPTURE CHITIN RIBBON GEOMETRY (REFERENCE 1 POD) ───────────────────────

function createSculptureRibbonGeometry(
  length: number,
  baseWidth: number,
  curvature: number,
  twist: number,
  segments: number = 32
): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const crossCols = 5;
  const crossRatios = [-1.0, -0.45, 0.0, 0.45, 1.0];
  const crestHeights = [0.0, 0.7, 1.0, 0.7, 0.0];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const y = length * u;
    const zArch = -curvature * Math.sin(Math.PI * u) + 0.10 * u * u;
    const w = baseWidth * Math.sin(Math.pow(u, 0.65) * Math.PI) * (1.05 - 0.25 * u);
    const angleTwist = twist * u;
    const cosT = Math.cos(angleTwist);
    const sinT = Math.sin(angleTwist);

    const crest = 0.06 * Math.sin(u * Math.PI);

    for (let c = 0; c < crossCols; c++) {
      const rx = crossRatios[c] * w;
      const rz = zArch + crestHeights[c] * crest;

      const xFinal = rx * cosT - rz * sinT;
      const zFinal = rx * sinT + rz * cosT;

      positions.push(xFinal, y, zFinal);
      uvs.push((crossRatios[c] + 1) * 0.5, u);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let c = 0; c < crossCols - 1; c++) {
      const rowA = i * crossCols;
      const rowB = (i + 1) * crossCols;

      const p0 = rowA + c;
      const p1 = rowA + c + 1;
      const p2 = rowB + c + 1;
      const p3 = rowB + c;

      indices.push(p0, p1, p2);
      indices.push(p0, p2, p3);
    }
  }

  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  return geom;
}

// ─── SWEEPING CHROME TENDRIL SPLINE (REFERENCE 1 SPINES) ───────────────────────

function createSweepingTendrilGeometry(
  length: number,
  radius: number,
  curlDirection: number,
  reachMultiplier: number = 1.0
): THREE.BufferGeometry {
  const points: THREE.Vector3[] = [];
  const segments = 40;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const r = (0.28 + length * t) * reachMultiplier;
    const angle = curlDirection * (t * 1.65 + 0.40 * Math.sin(t * Math.PI * 1.5));
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);
    const z = Math.sin(t * Math.PI) * 0.45 - 0.28 * t;
    points.push(new THREE.Vector3(x, y, z));
  }

  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, 48, radius, 16, false);
}

// ─── 3D RADIAL VOLUMETRIC SMOKE BLAST HERO EXPERIENCE ─────────────────────────

export const OrganicSculptureScene: React.FC<OrganicSculptureProps> = ({
  scrollProgress = 0,
  scrollProgressRef,
}) => {
  const { scene, camera, viewport } = useThree();
  const rootGroupRef = React.useRef<THREE.Group>(null);
  const coreRef = React.useRef<THREE.Group>(null);
  const coreMeshRef = React.useRef<THREE.Mesh>(null);

  // Groups
  const chromeChitinRef = React.useRef<THREE.Group>(null); // Chitin Shell Plates (16)
  const glassTier1Ref = React.useRef<THREE.Group>(null);   // Inner Glass Ribbons (16)
  const glassTier2Ref = React.useRef<THREE.Group>(null);   // Outer Glass Scythes (16)
  const tendrilsRef = React.useRef<THREE.Group>(null);     // Sweeping Chrome Tendrils (24)

  // Atmospheric Nebula Core Glow Disc (Subtle Violet Backlight right behind nucleus)
  const glowDisc1Ref = React.useRef<THREE.Mesh>(null);

  // Smooth lerp states
  const smoothScroll = React.useRef(scrollProgressRef?.current ?? scrollProgress);
  const mousePos = React.useRef({ x: 0, y: 0 });
  const targetMousePos = React.useRef({ x: 0, y: 0 });

  // 1. Studio HDRI Reflection Texture (Cached singleton)
  React.useEffect(() => {
    const envTexture = getStudioEnvironmentTexture();
    scene.environment = envTexture;

    return () => {
      scene.environment = null;
    };
  }, [scene]);

  // 2. High-Performance Physical Materials (Cool Graphite & Electric Cyan Specs)
  const liquidChromeMat = React.useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#0E1217"),
        metalness: 0.99,
        roughness: 0.025,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        reflectivity: 1.0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 1.0,
      }),
    []
  );

  const translucentGlassMat = React.useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#031D28"),
        emissive: new THREE.Color("#063346"),
        emissiveIntensity: 0.25,
        roughness: 0.035,
        metalness: 0.15,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        specularColor: new THREE.Color("#BAE6FD"),
        specularIntensity: 1.0,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
      }),
    []
  );

  // Faceted Translucent Cyan-Blue Crystalline Nucleus (Reference 1 gem transformed to Cyan)
  const coreMaterial = React.useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#02141E"),
        emissive: new THREE.Color("#0CC0FD"),
        emissiveIntensity: 0.85,
        roughness: 0.03,
        metalness: 0.80,
        clearcoat: 1.0,
        clearcoatRoughness: 0.01,
        transparent: true,
        opacity: 0.95,
      }),
    []
  );

  // 3. High-Performance Texture-Backed Smoke Shader Material (Cached singleton)
  const noiseTexture = React.useMemo(() => getSeamlessNoiseTexture(), []);

  const smokeShaderMat = React.useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: smokeVertexShader,
        fragmentShader: smokeFragmentShader,
        uniforms: {
          uNoiseTexture: { value: noiseTexture },
          uTime: { value: 0 },
          uScrollProgress: { value: 0 },
          uColorCore: { value: new THREE.Color("#BAE6FD") },
          uColorCyan: { value: new THREE.Color("#0CC0FD") },
          uColorDeepCyan: { value: new THREE.Color("#087EAA") },
          uColorSecBlue: { value: new THREE.Color("#176B91") },
          uColorDarkTeal: { value: new THREE.Color("#06445F") },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.NormalBlending,
      }),
    [noiseTexture]
  );

  // 4. Procedural Geometries (Memoized)
  const smokePuffGeom = React.useMemo(() => createSmokePuffGeometry(160), []);

  const chitinPlateGeom = React.useMemo(() => createSculptureRibbonGeometry(1.3, 0.24, 0.35, 0.20, 36), []);
  const glassTier1Geom = React.useMemo(() => createSculptureRibbonGeometry(2.2, 0.26, 0.42, 0.30, 42), []);
  const glassTier2Geom = React.useMemo(() => createSculptureRibbonGeometry(3.6, 0.22, 0.50, 0.40, 48), []);

  const tendrilGeometries = React.useMemo(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const curlDir = (i % 2 === 0 ? 1 : -1) * 0.85;
      const isSweeper = i % 3 === 0;
      const reach = isSweeper ? 1.45 : 1.0;
      const length = isSweeper ? 4.8 : 3.4 + (i % 4) * 0.25;
      return createSweepingTendrilGeometry(length, isSweeper ? 0.015 : 0.020, curlDir, reach);
    });
  }, []);

  const coreNucleusGeom = React.useMemo(() => {
    const geom = new THREE.IcosahedronGeometry(0.42, 4);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const noise =
        0.05 * Math.sin(x * 7 + y * 5) +
        0.04 * Math.cos(z * 7 + x * 6);
      const len = Math.sqrt(x * x + y * y + z * z);
      const factor = 1 + noise;
      pos.setXYZ(i, (x / len) * (0.42 * factor), (y / len) * (0.60 * factor), (z / len) * (0.40 * factor));
    }
    geom.computeVertexNormals();
    return geom;
  }, []);

  const coreRingGeom = React.useMemo(() => new THREE.TorusGeometry(0.50, 0.024, 32, 128), []);
  const coreOuterRingGeom = React.useMemo(() => new THREE.TorusGeometry(0.64, 0.016, 32, 128), []);

  // Atmospheric Core Glow Texture (Subtle Electric Cyan Backlight right behind nucleus)
  const glowTexture1 = React.useMemo(
    () => createRadialGlowTexture("rgba(12, 192, 253, 0.40)", "rgba(8, 126, 170, 0.22)", "rgba(6, 68, 95, 0.0)"),
    []
  );

  const glowMat1 = React.useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glowTexture1,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [glowTexture1]
  );

  const glowPlaneGeom = React.useMemo(() => new THREE.PlaneGeometry(1, 1), []);

  // Mouse Parallax Listener
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;
      targetMousePos.current = { x: x * 0.18, y: y * 0.14 };
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // 5. ANIMATION FRAME — PURELY SCROLL-DRIVEN, DETERMINISTIC & FULLY REVERSIBLE
  useFrame((state, delta) => {
    const time = state.clock.getElapsedTime();
    const clampedDelta = Math.min(delta, 0.05);

    // Instantaneous bidirectional scroll response (supports ref or prop)
    const targetScroll = scrollProgressRef?.current ?? scrollProgress ?? 0;

    // Frame-rate independent fast responsive scroll tracking (immediate response, zero sluggishness)
    const lambda = 48.0;
    smoothScroll.current += (targetScroll - smoothScroll.current) * (1.0 - Math.exp(-lambda * clampedDelta));

    // Boundary snapping: immediately restore pristine sculpture at top and full dispersal at bottom
    if (targetScroll <= 0.002 && smoothScroll.current < 0.015) {
      smoothScroll.current = 0;
    } else if (targetScroll >= 0.998 && smoothScroll.current > 0.985) {
      smoothScroll.current = 1;
    }
    const sp = smoothScroll.current;

    mousePos.current.x = THREE.MathUtils.lerp(
      mousePos.current.x,
      targetMousePos.current.x,
      0.06
    );
    mousePos.current.y = THREE.MathUtils.lerp(
      mousePos.current.y,
      targetMousePos.current.y,
      0.06
    );

    // Update GPU Smoke Uniforms (time advances gently for subtle breathing, no fast looping)
    smokeShaderMat.uniforms.uTime.value = time * 0.15;
    smokeShaderMat.uniforms.uScrollProgress.value = sp;

    // Responsive Camera Positioning (Synchronized directly with scroll progress for deterministic reversal)
    const isPortrait = viewport.aspect < 1.0;
    const baseZ = isPortrait ? 9.8 : 7.2;
    const targetZ = isPortrait ? 7.6 : 5.8;
    camera.position.z = THREE.MathUtils.lerp(baseZ, targetZ, sp);

    // Root Group Motion & Responsive Scaling (ZERO Z-AXIS ROTATION! NO CIRCULAR VORTEX!)
    if (rootGroupRef.current) {
      const breath = Math.sin(time * 0.8) * 0.006;
      rootGroupRef.current.rotation.x = breath + mousePos.current.y * 0.08;
      rootGroupRef.current.rotation.y = mousePos.current.x * 0.10;
      rootGroupRef.current.rotation.z = 0; // ZERO SPINNING/VORTEX!

      const responsiveBaseScale = isPortrait ? 0.78 : 1.0;
      const globalScale = responsiveBaseScale * (1.0 + sp * 0.30);
      rootGroupRef.current.scale.set(globalScale, globalScale, globalScale);
    }

    // Central Core Pulse & Dissolution during Blast (starts immediately on scroll, fully reversible)
    const blastDissolve = THREE.MathUtils.smoothstep(sp, 0.04, 0.32);
    if (coreRef.current) {
      const coreScale = (1.0 - blastDissolve) * (1.0 + Math.sin(time * 1.5) * 0.03);
      coreRef.current.scale.set(coreScale, coreScale, coreScale);
      coreRef.current.visible = blastDissolve < 0.999;
    }
    if (coreMeshRef.current) {
      coreMaterial.opacity = 1.0 - blastDissolve;
      const flash = Math.sin(THREE.MathUtils.smoothstep(sp, 0.02, 0.20) * Math.PI) * 3.5;
      coreMaterial.emissiveIntensity = 0.8 + flash;
    }

    // Hide physical sculpture parts once smoke blast fully emerges, restore smoothly on reverse
    const isSculptureVisible = blastDissolve < 0.999;
    if (chromeChitinRef.current) {
      chromeChitinRef.current.visible = isSculptureVisible;
    }
    if (glassTier1Ref.current) {
      glassTier1Ref.current.visible = isSculptureVisible;
    }
    if (glassTier2Ref.current) {
      glassTier2Ref.current.visible = isSculptureVisible;
    }
    if (tendrilsRef.current) {
      tendrilsRef.current.visible = isSculptureVisible;
    }

    liquidChromeMat.opacity = THREE.MathUtils.lerp(1.0, 0.0, blastDissolve);
    translucentGlassMat.opacity = THREE.MathUtils.lerp(0.85, 0.0, blastDissolve);

    // ─── RADIAL PETALS & CHITIN PLATES (DRIVEN BY SCROLL, NOT SPINNING) ──────
    const updateRadialGroup = (
      parentGroup: THREE.Group | null,
      count: number,
      rClosed: number,
      rOpen: number,
      tangentSwirlClosed: number,
      pitchClosed: number,
      pitchOpen: number,
      zClosed: number,
      zOpen: number,
      scaleClosed: number,
      scaleOpen: number,
      startProgress: number,
      endProgress: number,
      offsetAngle: number = 0
    ) => {
      if (!parentGroup) return;
      const blast = THREE.MathUtils.smoothstep(sp, startProgress, endProgress);
      const r = THREE.MathUtils.lerp(rClosed, rOpen, blast);
      const pitch = THREE.MathUtils.lerp(pitchClosed, pitchOpen, blast);
      const curScale = THREE.MathUtils.lerp(scaleClosed, scaleOpen, blast);
      const tangentSwirl = THREE.MathUtils.lerp(tangentSwirlClosed, 0, blast);

      parentGroup.children.forEach((groupChild, idx) => {
        const baseAngle = (idx / count) * Math.PI * 2 + offsetAngle;

        groupChild.position.set(
          r * Math.cos(baseAngle),
          r * Math.sin(baseAngle),
          THREE.MathUtils.lerp(zClosed, zOpen, blast)
        );

        groupChild.rotation.set(0, 0, baseAngle - Math.PI / 2 + tangentSwirl);

        const mesh = groupChild.children[0] as THREE.Mesh | undefined;
        if (mesh) {
          mesh.rotation.x = pitch;
          mesh.scale.set(curScale, curScale, curScale);
        }
      });
    };

    if (isSculptureVisible) {
      // 1. Chrome Chitin Plates (16): Cradles nucleus at 0%, opens with scroll
      updateRadialGroup(
        chromeChitinRef.current,
        16,
        0.18, 4.20,
        1.10,
        0.15, 1.45,
        0.14, 0.18,
        0.55, 0.0,
        0.01, 0.28
      );

      // 2. Glass Ribbons (16): Cradles core at 0%, expands outward
      updateRadialGroup(
        glassTier1Ref.current,
        16,
        0.24, 3.40,
        0.95,
        0.18, 1.70,
        0.08, -0.15,
        0.35, 1.20,
        0.02, 0.55,
        Math.PI / 16
      );

      // 3. Outer Glass Scythes (16): Fans out to outer perimeter
      updateRadialGroup(
        glassTier2Ref.current,
        16,
        0.32, 4.80,
        0.80,
        0.22, 2.05,
        -0.04, -0.40,
        0.30, 1.15,
        0.03, 0.65
      );
    }

    // 4. Chrome Tendrils (24): Sweeping whip tendrils that flare outward with scroll (NO TIME SPIN)
    if (tendrilsRef.current) {
      const blastTendrils = THREE.MathUtils.smoothstep(sp, 0.01, 0.60);
      const flare = THREE.MathUtils.lerp(0.55, 3.2, blastTendrils);
      tendrilsRef.current.scale.set(flare, flare, flare);
      tendrilsRef.current.rotation.z = blastTendrils * 0.35; // Purely scroll-driven, no continuous spin!
      tendrilsRef.current.visible = isSculptureVisible;
    }

    // 5. Subtle Core Backlight (only right behind nucleus, expands warmly with blast)
    const blastGlow = THREE.MathUtils.smoothstep(sp, 0.01, 0.45);
    if (glowDisc1Ref.current) {
      const s1 = THREE.MathUtils.lerp(1.2, 2.8, blastGlow);
      glowDisc1Ref.current.scale.set(s1, s1, 1);
      glowMat1.opacity = THREE.MathUtils.lerp(0.35, 0.80, blastGlow);
    }
  });

  return (
    <group ref={rootGroupRef}>
      {/* ─── PROCEDURAL STUDIO ILLUMINATION ─── */}
      <ambientLight intensity={0.45} color="#080C10" />

      {/* Main Overhead Key Light (Cool Daylight White) */}
      <directionalLight
        position={[2, 6, 4]}
        intensity={2.6}
        color="#F8FAFC"
      />

      {/* Front Specular Edge Light (Razor-sharp Chrome & Jewel Glints) */}
      <directionalLight
        position={[2, 3, 5]}
        intensity={2.4}
        color="#FFFFFF"
      />

      {/* Lateral Electric Cyan Rim Light */}
      <directionalLight
        position={[-6, 1, 3]}
        intensity={4.2}
        color="#0CC0FD"
      />

      {/* Lateral Deep Blue Accent Light */}
      <directionalLight
        position={[6, -2, 2]}
        intensity={3.2}
        color="#176B91"
      />

      {/* Grazing Bottom Dark Teal Fill Light */}
      <directionalLight
        position={[0, -5, 2]}
        intensity={1.4}
        color="#087EAA"
      />

      {/* Dynamic Electric Cyan Core Point Light */}
      <pointLight
        position={[0, 0, 0.4]}
        intensity={4.5}
        distance={8.0}
        color="#0CC0FD"
      />

      {/* ─── ATMOSPHERIC CORE BACKLIGHT (CONCENTRATED BEHIND NUCLEUS) ─── */}
      <mesh ref={glowDisc1Ref} position={[0, 0, -0.4]} geometry={glowPlaneGeom} material={glowMat1} />

      {/* ─── PROCEDURAL VOLUMETRIC SMOKE & POWDER BLAST (180 PUFFS) ─── */}
      <mesh
        geometry={smokePuffGeom}
        material={smokeShaderMat}
        frustumCulled={false}
      />

      {/* ─── CENTRAL BIOMECHANICAL SCULPTURE ─── */}
      <group ref={coreRef} position={[0, 0, 0]}>
        {/* Faceted Violet Crystalline Nucleus */}
        <mesh ref={coreMeshRef} geometry={coreNucleusGeom} material={coreMaterial} />

        {/* Polished Chrome Equatorial Rings */}
        <mesh geometry={coreRingGeom} material={liquidChromeMat} rotation={[Math.PI / 2.3, 0.15, 0]} />
        <mesh geometry={coreOuterRingGeom} material={liquidChromeMat} rotation={[Math.PI / 1.8, -0.22, 0.4]} />
      </group>

      {/* Layer 1: Dark Obsidian Chitin Shell Plates (16) */}
      <group ref={chromeChitinRef}>
        {Array.from({ length: 16 }).map((_, i) => (
          <group key={`chitin-${i}`}>
            <mesh geometry={chitinPlateGeom} material={liquidChromeMat} />
          </group>
        ))}
      </group>

      {/* Layer 2: Translucent Violet Glass Ribbons (16) */}
      <group ref={glassTier1Ref}>
        {Array.from({ length: 16 }).map((_, i) => (
          <group key={`glass1-${i}`}>
            <mesh geometry={glassTier1Geom} material={translucentGlassMat} />
          </group>
        ))}
      </group>

      {/* Layer 3: Outer Sweeping Glass Scythes (16) */}
      <group ref={glassTier2Ref}>
        {Array.from({ length: 16 }).map((_, i) => (
          <group key={`glass2-${i}`}>
            <mesh geometry={glassTier2Geom} material={translucentGlassMat} />
          </group>
        ))}
      </group>

      {/* Layer 4: Sweeping Chrome Tendrils & Spines (24) */}
      <group ref={tendrilsRef}>
        {tendrilGeometries.map((geom, i) => (
          <mesh
            key={`tendril-${i}`}
            geometry={geom}
            material={liquidChromeMat}
            rotation={[0, 0, (i / 24) * Math.PI * 2]}
          />
        ))}
      </group>
    </group>
  );
};
