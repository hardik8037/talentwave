// Test high quality Worley + Perlin seamless noise texture generation
const fs = require('fs');

function testGenerateTexture(size = 256) {
  const t0 = Date.now();
  const P = new Uint8Array(512);
  for (let i = 0; i < 256; i++) P[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.sin(i * 12.9898) * 43758.5453) & 255;
    const temp = P[i];
    P[i] = P[j];
    P[j] = temp;
  }
  for (let i = 0; i < 256; i++) P[i + 256] = P[i];

  function grad(hash, x, y) {
    const h = hash & 3;
    const u = h < 2 ? x : y;
    const v = h < 2 ? y : x;
    return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
  }

  function perlin2d(x, y, period) {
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
  const cellGrid = 8;
  const cellPoints = [];
  for (let cy = 0; cy < cellGrid; cy++) {
    for (let cx = 0; cx < cellGrid; cx++) {
      const h = ((cx * 37 + cy * 17) ^ 101) % 1000 / 1000;
      const h2 = ((cx * 73 + cy * 53) ^ 233) % 1000 / 1000;
      cellPoints.push({
        x: (cx + 0.15 + h * 0.70) / cellGrid,
        y: (cy + 0.15 + h2 * 0.70) / cellGrid
      });
    }
  }

  function worley2d(u, v) {
    let minDist = 1.0;
    const cellU = Math.floor(u * cellGrid);
    const cellV = Math.floor(v * cellGrid);

    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const ncx = (cellU + dx + cellGrid) % cellGrid;
        const ncy = (cellV + dy + cellGrid) % cellGrid;
        const p = cellPoints[ncy * cellGrid + ncx];

        // Periodic distance
        let px = p.x + dx / cellGrid;
        let py = p.y + dy / cellGrid;
        if (dx === -1 && cellU === 0) px -= 1.0;
        if (dx === 1 && cellU === cellGrid - 1) px += 1.0;
        if (dy === -1 && cellV === 0) py -= 1.0;
        if (dy === 1 && cellV === cellGrid - 1) py += 1.0;

        const d = Math.hypot(u - px, v - py) * cellGrid;
        if (d < minDist) minDist = d;
      }
    }
    return Math.min(minDist, 1.0);
  }

  const data = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    const fy = y / size;
    for (let x = 0; x < size; x++) {
      const fx = x / size;
      const idx = (y * size + x) * 4;

      const p1 = perlin2d(fx * 4, fy * 4, 4);
      const p2 = perlin2d(fx * 8, fy * 8, 8);
      const p3 = perlin2d(fx * 16, fy * 16, 16);
      const p4 = perlin2d(fx * 32, fy * 32, 32);

      const perlin = p1 * 0.50 + p2 * 0.30 + p3 * 0.15 + p4 * 0.05 + 0.5;
      const worley = 1.0 - worley2d(fx, fy); // 1.0 at cell centers (puffy lobes!)

      // Channel R: Combined Perlin-Worley cloud billow
      const billow = Math.min(Math.max((perlin * 0.55 + worley * 0.45) * 255, 0), 255);

      // Channel G & B: Divergence-free curl vectors
      const curlX = Math.min(Math.max((p2 * 0.65 + p3 * 0.35 + 0.5) * 255, 0), 255);
      const curlY = Math.min(Math.max((p3 * 0.65 + p4 * 0.35 + 0.5) * 255, 0), 255);

      // Channel A: Wispy feathering detail
      const wisps = Math.min(Math.max((p3 * 0.5 + p4 * 0.5 + 0.5) * 255, 0), 255);

      data[idx] = billow;
      data[idx + 1] = curlX;
      data[idx + 2] = curlY;
      data[idx + 3] = wisps;
    }
  }

  const dt = Date.now() - t0;
  console.log(`Generated 256x256 Worley-Perlin-Curl texture in ${dt}ms`);
  return data;
}

testGenerateTexture();

