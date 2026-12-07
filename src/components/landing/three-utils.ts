import * as THREE from "three";

/**
 * Creates a soft radial glow texture on an offscreen canvas so Three.js Points
 * render as luminous circular bokeh particles instead of hard squares.
 */
export function createGlowTexture(size = 64): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const half = size / 2;
    const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.28, "rgba(255, 255, 255, 0.78)");
    gradient.addColorStop(0.6, "rgba(255, 255, 255, 0.18)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an offscreen studio PMREM environment map matching Droply's
 * Champagne, Amethyst, and Glacier palette so MeshPhysicalMaterial reflects rich highlights.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): {
  envMap: THREE.Texture;
  dispose: () => void;
} {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#07070C");

  const panelGeo = new THREE.PlaneGeometry(1, 1);

  const makeLightCard = (
    color: string,
    intensity: number,
    pos: [number, number, number],
    scale: [number, number, number]
  ) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(panelGeo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
    return mat;
  };

  const mats = [
    makeLightCard("#F7ECD6", 4.2, [0, 7, 3], [8, 4, 1]),
    makeLightCard("#8B5CF6", 4.6, [-6.5, 1.5, 2], [6, 7, 1]),
    makeLightCard("#7DD3FC", 3.6, [6.5, -1, 2.5], [6, 6, 1]),
    makeLightCard("#E8D5B0", 2.5, [0, -6, 2], [7, 3, 1]),
    makeLightCard("#FFFFFF", 5.0, [2.5, 4.5, 6], [2.4, 2.4, 1]),
  ];

  const renderTarget = pmrem.fromScene(envScene, 0.04);

  panelGeo.dispose();
  mats.forEach((m) => m.dispose());
  pmrem.dispose();

  return {
    envMap: renderTarget.texture,
    dispose: () => {
      renderTarget.dispose();
    },
  };
}

/**
 * Sculpted 3D teardrop geometry matching Droply's liquid drop mark.
 */
export function createDropletGeometry(
  radialSegments = 48,
  profileSteps = 32
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i <= profileSteps; i++) {
    const t = i / profileSteps; // 0 = bottom pole, 1 = top tip
    const y = (t - 0.38) * 1.45;
    // Smooth teardrop silhouette: rounded bottom, tapered top tip
    const radius = Math.sin(Math.PI * Math.pow(t, 0.72)) * Math.pow(1 - t * 0.78, 0.42) * 0.68;
    points.push(new THREE.Vector2(Math.max(0.0001, radius), y));
  }
  const geometry = new THREE.LatheGeometry(points, radialSegments);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Smoothly displaces a closed BufferGeometry along vertex normals using
 * multi-frequency trigonometric waves without per-frame allocations.
 */
export function applyOrganicDisplacement(
  geometry: THREE.BufferGeometry,
  basePositions: Float32Array,
  time: number,
  amplitude: number,
  frequency = 2.6
): void {
  const posAttr = geometry.getAttribute("position") as THREE.BufferAttribute;
  const arr = posAttr.array as Float32Array;

  for (let i = 0; i < arr.length; i += 3) {
    const bx = basePositions[i];
    const by = basePositions[i + 1];
    const bz = basePositions[i + 2];

    const len = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
    const nx = bx / len;
    const ny = by / len;
    const nz = bz / len;

    const wave1 = Math.sin(nx * frequency + time * 2.2) * Math.cos(ny * frequency - time * 1.6);
    const wave2 = Math.sin((ny + nz) * (frequency * 1.35) + time * 2.9);
    const offset = (wave1 * 0.65 + wave2 * 0.35) * amplitude;

    arr[i] = bx + nx * offset;
    arr[i + 1] = by + ny * offset;
    arr[i + 2] = bz + nz * offset;
  }

  posAttr.needsUpdate = true;
  geometry.computeVertexNormals();
}

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function easeOutCubic(t: number): number {
  const inv = 1 - clamp01(t);
  return 1 - inv * inv * inv;
}

export function easeInQuad(t: number): number {
  const c = clamp01(t);
  return c * c;
}
