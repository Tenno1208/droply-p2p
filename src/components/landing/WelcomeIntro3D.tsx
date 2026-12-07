"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { motion } from "framer-motion";
import { Instrument_Serif } from "next/font/google";
import {
  applyOrganicDisplacement,
  clamp01,
  createDropletGeometry,
  createGlowTexture,
  createStudioEnvironment,
  easeInQuad,
  easeOutCubic,
} from "./three-utils";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const serif: CSSProperties = { fontFamily: display.style.fontFamily };

const pearlText: CSSProperties = {
  backgroundImage:
    "linear-gradient(180deg, #FFFFFF 0%, #F4F1FA 48%, #D9C9A8 100%)",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const INTRO_DURATION_MS = 2600;

interface WelcomeIntro3DProps {
  reduceMotion: boolean;
  onSkip: () => void;
  onComplete: () => void;
}

export function WelcomeIntro3D({
  reduceMotion,
  onSkip,
  onComplete,
}: WelcomeIntro3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const fallbackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const [phaseLabel, setPhaseLabel] = useState("Menyiapkan jalur P2P");
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (reduceMotion) {
      const quickTimer = window.setTimeout(() => onCompleteRef.current(), 320);
      return () => window.clearTimeout(quickTimer);
    }

    const phaseTimer1 = window.setTimeout(
      () => setPhaseLabel("Mengkalibrasi ruang enkripsi"),
      820
    );
    const phaseTimer2 = window.setTimeout(
      () => setPhaseLabel("Siap menghubungkan perangkat"),
      1750
    );
    const doneTimer = window.setTimeout(
      () => onCompleteRef.current(),
      INTRO_DURATION_MS
    );

    return () => {
      window.clearTimeout(phaseTimer1);
      window.clearTimeout(phaseTimer2);
      window.clearTimeout(doneTimer);
    };
  }, [reduceMotion]);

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 1.15, 7.6);

    const studioEnv = createStudioEnvironment(renderer);
    scene.environment = studioEnv.envMap;

    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0.58, 0);
    scene.add(stageGroup);

    // Studio Lighting
    const ambientLight = new THREE.AmbientLight("#B9A4F8", 0.45);
    scene.add(ambientLight);

    const champagneLight = new THREE.PointLight("#F7ECD6", 18, 22, 1.5);
    champagneLight.position.set(2.8, 3.6, 4.2);
    stageGroup.add(champagneLight);

    const amethystLight = new THREE.PointLight("#8B5CF6", 22, 24, 1.4);
    amethystLight.position.set(-3.8, -0.6, 3.2);
    stageGroup.add(amethystLight);

    const glacierLight = new THREE.PointLight("#7DD3FC", 14, 20, 1.5);
    glacierLight.position.set(3.4, -1.8, -2.0);
    stageGroup.add(glacierLight);

    // 1. Falling 3D Liquid Teardrop
    const dropletGeo = createDropletGeometry(48, 32);
    const dropletMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#ECE6F8"),
      metalness: 0.12,
      roughness: 0.08,
      iridescence: 1.0,
      iridescenceIOR: 1.42,
      iridescenceThicknessRange: [180, 620],
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 2.0,
      transparent: true,
      opacity: 1,
    });
    const dropletMesh = new THREE.Mesh(dropletGeo, dropletMat);
    dropletMesh.position.set(0, 4.2, 0);
    stageGroup.add(dropletMesh);

    // 2. Iridescent Morphing Liquid Core Orb (appears on impact)
    const orbGeo = new THREE.IcosahedronGeometry(0.86, 5);
    const orbBasePositions = new Float32Array(
      (orbGeo.getAttribute("position") as THREE.BufferAttribute).array
    );
    const orbMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#DDD6FE"),
      emissive: new THREE.Color("#4C1D95"),
      emissiveIntensity: 0.45,
      metalness: 0.18,
      roughness: 0.1,
      iridescence: 1.0,
      iridescenceIOR: 1.48,
      iridescenceThicknessRange: [160, 680],
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 2.1,
      transparent: true,
      opacity: 0,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    orbMesh.scale.setScalar(0.01);
    stageGroup.add(orbMesh);

    // Inner glowing energy nucleus
    const coreGeo = new THREE.SphereGeometry(0.42, 24, 24);
    const coreMat = new THREE.MeshBasicMaterial({
      color: "#F7ECD6",
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    stageGroup.add(coreMesh);

    // 3. Concentric 3D Shockwave Ripple Rings
    const rippleColors = ["#E8D5B0", "#B9A4F8", "#7DD3FC"];
    const rippleRings = rippleColors.map((hex, index) => {
      const ringGeo = new THREE.TorusGeometry(1, 0.014, 16, 120);
      const ringMat = new THREE.MeshBasicMaterial({
        color: hex,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.44;
      ring.rotation.y = (index - 1) * 0.12;
      ring.position.y = -0.32;
      stageGroup.add(ring);
      return { mesh: ring, geo: ringGeo, mat: ringMat, delay: 0.62 + index * 0.15 };
    });

    // 4. Orbital P2P Gyroscope Rings
    const orbitSpecs = [
      { radius: 1.52, tube: 0.008, color: "#E8D5B0", tiltX: 1.15, tiltZ: 0.42 },
      { radius: 1.88, tube: 0.007, color: "#7DD3FC", tiltX: -1.02, tiltZ: -0.58 },
    ];
    const orbitRings = orbitSpecs.map((spec) => {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 12, 128);
      const mat = new THREE.MeshBasicMaterial({
        color: spec.color,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.set(spec.tiltX, 0, spec.tiltZ);
      stageGroup.add(mesh);
      return { mesh, geo, mat, spec };
    });

    // 5. Particle Constellation (Stardust & Impact Vortex)
    const particleCount = 850;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount * 4); // radius, angle, yOffset, speed

    const palette = [
      new THREE.Color("#F7ECD6"),
      new THREE.Color("#E8D5B0"),
      new THREE.Color("#B9A4F8"),
      new THREE.Color("#8B5CF6"),
      new THREE.Color("#7DD3FC"),
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const i4 = i * 4;
      const band = i / particleCount;
      const baseRadius = 1.2 + Math.pow(band, 0.75) * 4.4;
      const angle = Math.random() * Math.PI * 2;
      const yOff = (Math.random() - 0.5) * 2.1 * (0.4 + band * 0.7);
      const speed = (0.35 + Math.random() * 0.8) * (i % 2 === 0 ? 1 : -0.65);

      particleSeeds[i4] = baseRadius;
      particleSeeds[i4 + 1] = angle;
      particleSeeds[i4 + 2] = yOff;
      particleSeeds[i4 + 3] = speed;

      positions[i3] = Math.cos(angle) * baseRadius * 0.28;
      positions[i3 + 1] = yOff * 0.6 + 1.4;
      positions[i3 + 2] = Math.sin(angle) * baseRadius * 0.28;

      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const glowTexture = createGlowTexture(64);
    const particleMat = new THREE.PointsMaterial({
      size: 0.085,
      map: glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    stageGroup.add(particles);

    // Pointer Parallax
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const startTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const elapsedSec = (now - startTime) / 1000;
      const normalized = clamp01((now - startTime) / INTRO_DURATION_MS);

      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${easeOutCubic(normalized)})`;
      }

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      // Act 1: Teardrop descent (0.00s -> 0.62s)
      const impactTime = 0.62;
      if (elapsedSec < impactTime + 0.14) {
        const dropProgress = clamp01(elapsedSec / impactTime);
        const easedDrop = easeInQuad(dropProgress);
        dropletMesh.position.y = 4.2 - easedDrop * 4.25;
        dropletMesh.rotation.y = elapsedSec * 2.4;

        // Subtle aerodynamic stretch on fall, squash right at impact
        const stretch = dropProgress < 0.85 ? 1 + dropProgress * 0.28 : 1.24 - (dropProgress - 0.85) * 3.2;
        const radialScale = 1 / Math.sqrt(Math.max(0.7, stretch));
        dropletMesh.scale.set(radialScale * 0.72, stretch * 0.72, radialScale * 0.72);

        if (elapsedSec > impactTime) {
          const vanish = clamp01((elapsedSec - impactTime) / 0.14);
          dropletMat.opacity = 1 - vanish;
          dropletMesh.scale.multiplyScalar(1 - vanish * 0.65);
        }
      } else {
        dropletMesh.visible = false;
      }

      // Act 2 & 3: Iridescent Orb birth + organic ripples (0.60s+)
      if (elapsedSec >= 0.6) {
        const orbElapsed = elapsedSec - 0.6;
        const appear = easeOutCubic(clamp01(orbElapsed / 0.42));
        const overshoot =
          orbElapsed < 0.45
            ? Math.sin((orbElapsed / 0.45) * Math.PI) * 0.16
            : 0;
        const breathe = 1 + Math.sin(elapsedSec * 3.1) * 0.025;
        const scale = (appear + overshoot) * breathe;

        orbMesh.scale.setScalar(Math.max(0.01, scale));
        orbMat.opacity = clamp01(orbElapsed / 0.2);
        orbMesh.rotation.y = orbElapsed * 0.52 + pointer.x * 0.35;
        orbMesh.rotation.x = Math.sin(orbElapsed * 0.9) * 0.16 - pointer.y * 0.22;

        // Ripple intensity peaks on impact then settles smoothly
        const rippleAmp = 0.055 * Math.exp(-orbElapsed * 0.9) + 0.022;
        applyOrganicDisplacement(orbGeo, orbBasePositions, elapsedSec * 1.35, rippleAmp, 2.8);

        coreMat.opacity = 0.35 * appear + Math.sin(elapsedSec * 4.5) * 0.06;
        coreMesh.scale.setScalar(0.85 + Math.sin(elapsedSec * 4.0) * 0.08);
      }

      // Shockwave Ripple Rings
      for (const ring of rippleRings) {
        const t = elapsedSec - ring.delay;
        if (t > 0 && t < 1.65) {
          const p = clamp01(t / 1.55);
          const eased = easeOutCubic(p);
          const scale = 0.35 + eased * 4.9;
          ring.mesh.scale.setScalar(scale);
          ring.mat.opacity = (1 - p) * (1 - p) * 0.72;
        } else {
          ring.mat.opacity = 0;
        }
      }

      // Gyroscope Orbital Rings
      orbitRings.forEach((orbit, idx) => {
        const t = clamp01((elapsedSec - 0.72 - idx * 0.12) / 0.65);
        const eased = easeOutCubic(t);
        orbit.mat.opacity = eased * 0.52;
        orbit.mesh.scale.setScalar(0.55 + eased * 0.45);
        orbit.mesh.rotation.y = elapsedSec * (idx === 0 ? 0.55 : -0.42);
        orbit.mesh.rotation.z =
          orbit.spec.tiltZ + Math.sin(elapsedSec * 0.9 + idx) * 0.08;
      });

      // Particle Constellation Expansion & Swirl
      const burstProgress = easeOutCubic(clamp01((elapsedSec - 0.58) / 1.15));
      const posAttr = particleGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        const i4 = i * 4;
        const baseR = particleSeeds[i4];
        const baseA = particleSeeds[i4 + 1];
        const yOff = particleSeeds[i4 + 2];
        const speed = particleSeeds[i4 + 3];

        const currentR = baseR * (0.16 + burstProgress * 0.84);
        const currentA = baseA + elapsedSec * speed * 0.45;
        const ySpiral =
          yOff * (0.25 + burstProgress * 0.75) +
          (1 - burstProgress) * (1.2 - clamp01(elapsedSec / 0.62) * 1.2);

        arr[i3] = Math.cos(currentA) * currentR;
        arr[i3 + 1] = ySpiral + Math.sin(elapsedSec * 1.6 + i) * 0.04;
        arr[i3 + 2] = Math.sin(currentA) * currentR;
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = pointer.x * 0.18;
      particles.rotation.x = -pointer.y * 0.12;

      // Smooth Camera Dolly + Pointer Parallax
      const dolly = easeOutCubic(clamp01((elapsedSec - 0.55) / 1.4));
      const targetCamZ = 7.6 - dolly * 1.35;
      const targetCamY = 1.15 - dolly * 0.55;
      camera.position.x += (pointer.x * 0.48 - camera.position.x) * 0.05;
      camera.position.y += (targetCamY - pointer.y * 0.32 - camera.position.y) * 0.05;
      camera.position.z += (targetCamZ - camera.position.z) * 0.05;
      camera.lookAt(0, 0.28, 0);

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("resize", handleResize);

      dropletGeo.dispose();
      dropletMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      rippleRings.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      orbitRings.forEach((o) => {
        o.geo.dispose();
        o.mat.dispose();
      });
      particleGeo.dispose();
      particleMat.dispose();
      glowTexture.dispose();
      studioEnv.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reduceMotion]);

  return (
    <motion.div
      key="droply-intro-3d"
      initial={{ opacity: 1 }}
      exit={{
        y: "-100%",
        transition: { duration: 0.85, ease: [0.76, 0, 0.24, 1] },
      }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-end overflow-hidden bg-[#05050A] px-6 pb-16 sm:pb-20"
    >
      {/* Subtle Ambient Aura */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(48% 48% at 50% 42%, rgba(139,92,246,0.22) 0%, rgba(232,213,176,0.08) 42%, rgba(5,5,10,0) 76%)",
        }}
      />

      {/* Fullscreen Three.js Canvas */}
      <div
        ref={mountRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Graceful fallback orb if WebGL unavailable or reduced-motion active */}
      <div
        ref={fallbackRef}
        className="pointer-events-none absolute left-1/2 top-[40%] h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[1px] transition-opacity duration-300"
        style={{
          opacity: reduceMotion ? 1 : 0,
          background:
            "radial-gradient(circle at 35% 30%, #F7ECD6 0%, #B9A4F8 45%, #8B5CF6 75%, transparent 100%)",
          boxShadow: "0 0 80px rgba(139,92,246,0.55)",
        }}
        aria-hidden="true"
      />

      {/* Synchronized Typography & Progress UI */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 12, letterSpacing: "0.14em" }}
          animate={{ opacity: 1, y: 0, letterSpacing: "-0.01em" }}
          transition={{
            delay: reduceMotion ? 0 : 0.62,
            duration: reduceMotion ? 0.2 : 0.85,
            ease: EASE,
          }}
          style={{ ...serif, ...pearlText }}
          className="text-5xl sm:text-6xl"
        >
          Droply
        </motion.h2>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            delay: reduceMotion ? 0 : 0.78,
            duration: reduceMotion ? 0.2 : 0.55,
          }}
          className="mt-2 text-xs sm:text-sm text-[#A7A3B9]"
        >
          {phaseLabel}
        </motion.p>

        <div className="mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/[0.08]">
          <div
            ref={progressFillRef}
            className="h-full w-full origin-left rounded-full"
            style={{
              transform: reduceMotion ? "scaleX(1)" : "scaleX(0)",
              background:
                "linear-gradient(90deg, #E8D5B0 0%, #B9A4F8 55%, #7DD3FC 100%)",
            }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className="relative z-10 mt-6 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-xs text-[#A7A3B9] backdrop-blur-md transition hover:border-[#E8D5B0]/35 hover:text-white cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#E8D5B0]"
      >
        Lewati intro
      </button>
    </motion.div>
  );
}
