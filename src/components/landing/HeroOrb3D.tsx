"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  applyOrganicDisplacement,
  createGlowTexture,
  createStudioEnvironment,
} from "./three-utils";

interface HeroOrb3DProps {
  reduceMotion: boolean;
  pulseKey: number;
}

export function HeroOrb3D({ reduceMotion, pulseKey }: HeroOrb3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const pulseBoostRef = useRef(0);

  useEffect(() => {
    pulseBoostRef.current = 1;
  }, [pulseKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || reduceMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      if (fallbackRef.current) {
        fallbackRef.current.style.opacity = "1";
      }
      return;
    }

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 440;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
    camera.position.set(0, 0.15, 5.2);

    const studioEnv = createStudioEnvironment(renderer);
    scene.environment = studioEnv.envMap;

    const root = new THREE.Group();
    scene.add(root);

    scene.add(new THREE.AmbientLight("#B9A4F8", 0.5));

    const keyLight = new THREE.PointLight("#F7ECD6", 16, 18, 1.4);
    keyLight.position.set(2.4, 2.8, 3.6);
    root.add(keyLight);

    const rimLight = new THREE.PointLight("#8B5CF6", 18, 18, 1.4);
    rimLight.position.set(-3.2, -1.2, 2.5);
    root.add(rimLight);

    const accentLight = new THREE.PointLight("#7DD3FC", 12, 18, 1.5);
    accentLight.position.set(2.8, -2.0, -1.5);
    root.add(accentLight);

    // Central Iridescent Liquid Orb
    const orbGeo = new THREE.IcosahedronGeometry(0.92, 5);
    const orbBasePositions = new Float32Array(
      (orbGeo.getAttribute("position") as THREE.BufferAttribute).array
    );
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#E2DAFB"),
      emissive: new THREE.Color("#4C1D95"),
      emissiveIntensity: 0.38,
      metalness: 0.16,
      roughness: 0.09,
      iridescence: 1.0,
      iridescenceIOR: 1.46,
      iridescenceThicknessRange: [170, 660],
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.0,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    root.add(orbMesh);

    // Subtle Orbital Rings
    const ringConfigs = [
      { radius: 1.38, tube: 0.007, color: "#E8D5B0", rx: 1.18, rz: 0.36 },
      { radius: 1.62, tube: 0.006, color: "#7DD3FC", rx: -1.04, rz: -0.44 },
    ];
    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, 110);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.42,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(cfg.rx, 0, cfg.rz);
      root.add(mesh);
      return { mesh, geo, mat, cfg };
    });

    // Floating Particle Halo
    const particleCount = 190;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount * 4);
    const palette = [
      new THREE.Color("#F7ECD6"),
      new THREE.Color("#B9A4F8"),
      new THREE.Color("#7DD3FC"),
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const i4 = i * 4;
      const r = 1.25 + Math.random() * 1.15;
      const angle = Math.random() * Math.PI * 2;
      const yOff = (Math.random() - 0.5) * 1.6;
      const speed = (0.25 + Math.random() * 0.45) * (i % 2 === 0 ? 1 : -0.75);

      seeds[i4] = r;
      seeds[i4 + 1] = angle;
      seeds[i4 + 2] = yOff;
      seeds[i4 + 3] = speed;

      positions[i3] = Math.cos(angle) * r;
      positions[i3 + 1] = yOff;
      positions[i3 + 2] = Math.sin(angle) * r;

      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const glowTex = createGlowTexture(64);
    const particleMat = new THREE.PointsMaterial({
      size: 0.068,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    root.add(particles);

    // Interactive Pointer Tracking
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      pointer.tx = Math.max(-1.2, Math.min(1.2, nx));
      pointer.ty = Math.max(-1.2, Math.min(1.2, ny));
    };
    const onPointerLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    container.addEventListener("pointerleave", onPointerLeave, { passive: true });

    // ResizeObserver for crisp responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(1, entry.contentRect.width);
      const h = Math.max(1, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Pause animation when off-screen or tab hidden
    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const startTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const t = (now - startTime) / 1000;
      pulseBoostRef.current *= 0.94;
      const pulse = pulseBoostRef.current;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      const amplitude = 0.024 + pulse * 0.036;
      applyOrganicDisplacement(orbGeo, orbBasePositions, t * 1.1, amplitude, 2.5);

      const scale = 1 + Math.sin(t * 1.8) * 0.025 + pulse * 0.05;
      orbMesh.scale.setScalar(scale);
      orbMesh.rotation.y = t * 0.35 + pointer.x * 0.45;
      orbMesh.rotation.x = Math.sin(t * 0.6) * 0.12 - pointer.y * 0.3;
      orbMat.emissiveIntensity = 0.38 + pulse * 0.35;

      rings.forEach((ring, idx) => {
        ring.mesh.rotation.y = t * (idx === 0 ? 0.38 : -0.3) + pointer.x * 0.28;
        ring.mesh.rotation.x =
          ring.cfg.rx + Math.sin(t * 0.7 + idx) * 0.08 - pointer.y * 0.2;
        ring.mat.opacity = 0.38 + pulse * 0.25;
      });

      const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const i4 = i * 4;
        const r = seeds[i4] * (1 + pulse * 0.08);
        const angle = seeds[i4 + 1] + t * seeds[i4 + 3] * 0.45;
        const yOff = seeds[i4 + 2];

        arr[i3] = Math.cos(angle) * r;
        arr[i3 + 1] = yOff + Math.sin(t * 1.4 + i) * 0.04;
        arr[i3 + 2] = Math.sin(angle) * r;
      }
      posAttr.needsUpdate = true;

      root.rotation.y = pointer.x * 0.14;
      root.rotation.x = -pointer.y * 0.1;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerleave", onPointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      orbGeo.dispose();
      orbMat.dispose();
      rings.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      particleGeo.dispose();
      particleMat.dispose();
      glowTex.dispose();
      studioEnv.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reduceMotion]);

  return (
    <div ref={mountRef} className="relative h-full w-full" aria-hidden="true">
      {/* Fallback 2D iridescent sphere when reduced-motion is enabled or WebGL fails */}
      <div
        ref={fallbackRef}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300"
        style={{ opacity: reduceMotion ? 1 : 0 }}
      >
        <div
          className="absolute -inset-[45%] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(139,92,246,0.42) 0%, rgba(125,211,252,0.12) 45%, transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            boxShadow:
              "0 30px 80px -20px rgba(139,92,246,0.55), inset 0 0 0 1px rgba(255,255,255,0.18)",
          }}
        >
          <div
            className="dl-spin absolute -inset-1/4"
            style={{
              background:
                "conic-gradient(from 0deg, #8B5CF6, #7DD3FC, #E8D5B0, #F0ABFC, #6366F1, #8B5CF6)",
              filter: "blur(16px)",
            }}
          />
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 32% 26%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.18) 16%, transparent 38%)",
            }}
          />
        </div>
      </div>
    </div>
  );
}
