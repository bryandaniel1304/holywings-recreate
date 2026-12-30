"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { Mood } from "@/lib/mood";

const NIGHT = {
  ring: new THREE.Color("#ffc90d"),
  ringDeep: new THREE.Color("#c99700"),
  disk: new THREE.Color("#060504"),
  dust: new THREE.Color("#ffd45a"),
  tick: new THREE.Color("#f4d88a"),
  rim: new THREE.Color("#f3d9a4"),
  key: new THREE.Color("#fff1cf"),
};
const DAY = {
  ring: new THREE.Color("#f3b400"),
  ringDeep: new THREE.Color("#8f5c00"),
  disk: new THREE.Color("#1a130a"),
  dust: new THREE.Color("#9c650d"),
  tick: new THREE.Color("#7c540a"),
  rim: new THREE.Color("#ffe9bd"),
  key: new THREE.Color("#fffaf0"),
};

const DUST_COUNT = 900;
const TICKS = 72;

function mulberry(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function useDust() {
  return useMemo(() => {
    const rnd = mulberry(20261229);
    const positions = new Float32Array(DUST_COUNT * 3);
    const sizes = new Float32Array(DUST_COUNT);
    const phases = new Float32Array(DUST_COUNT);
    for (let i = 0; i < DUST_COUNT; i += 1) {
      const angle = rnd() * Math.PI * 2;
      // Bias the cloud around the halo: a sparse disc plus a thin outer drift.
      const radius = 1.15 + Math.pow(rnd(), 0.72) * 3.9;
      const spread = 0.25 + (radius - 1.15) * 0.22;
      positions[i * 3] = Math.cos(angle) * radius + (rnd() - 0.5) * 0.5;
      positions[i * 3 + 1] = Math.sin(angle) * radius * 0.72 + (rnd() - 0.5) * 0.5;
      positions[i * 3 + 2] = (rnd() - 0.5) * 2.6 * spread;
      sizes[i] = 0.028 + Math.pow(rnd(), 2.2) * 0.085;
      phases[i] = rnd() * Math.PI * 2;
    }
    return { positions, sizes, phases };
  }, []);
}

const DUST_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vTwinkle;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float tw = 0.55 + 0.45 * sin(uTime * 0.8 + aPhase);
    vTwinkle = tw;
    gl_PointSize = aSize * uPixelRatio * (300.0 / max(0.8, -mv.z)) * (0.72 + 0.28 * tw);
    gl_Position = projectionMatrix * mv;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.04, d);
    gl_FragColor = vec4(uColor, a * uOpacity * (0.35 + 0.65 * vTwinkle));
  }
`;

function Dust({ mood, reduced }: { mood: Mood; reduced: boolean }) {
  const dust = useDust();
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  const blend = useRef(0);
  const moodRef = useRef<Mood>(mood);
  const dpr = useThree((state) => state.viewport.dpr);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uColor: { value: NIGHT.dust.clone() },
      uOpacity: { value: 0.85 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = moodRef.current === "day" ? 1 : 0;
    blend.current = reduced ? target : THREE.MathUtils.damp(blend.current, target, 2.2, dt);
    const mat = material.current;
    if (mat) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
      mat.uniforms.uPixelRatio.value = dpr;
      mat.uniforms.uColor.value.lerpColors(NIGHT.dust, DAY.dust, blend.current);
      mat.uniforms.uOpacity.value = THREE.MathUtils.lerp(0.86, 0.62, blend.current);
    }
    if (points.current) {
      points.current.rotation.z = state.clock.elapsedTime * 0.016;
      points.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.12;
    }
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[dust.positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[dust.sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[dust.phases, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={DUST_VERTEX}
        fragmentShader={DUST_FRAGMENT}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  );
}

function Ticks({ materialRef }: { materialRef: RefObject<THREE.MeshStandardMaterial | null> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const layout = useMemo(() => {
    return Array.from({ length: TICKS }, (_, index) => {
      const angle = (index / TICKS) * Math.PI * 2;
      const major = index % 6 === 0;
      const radius = 2.06;
      return {
        position: new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, 0),
        quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, angle - Math.PI / 2)),
        scale: new THREE.Vector3(major ? 0.03 : 0.014, major ? 0.2 : 0.09, 0.014),
      };
    });
  }, []);

  useLayoutEffect(() => {
    const inst = mesh.current;
    if (!inst) return;
    const dummy = new THREE.Object3D();
    layout.forEach((tick, index) => {
      dummy.position.copy(tick.position);
      dummy.quaternion.copy(tick.quaternion);
      dummy.scale.copy(tick.scale);
      dummy.updateMatrix();
      inst.setMatrixAt(index, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [layout]);

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, TICKS]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial ref={materialRef} color="#f4d88a" metalness={0.9} roughness={0.32} envMapIntensity={1.1} toneMapped={false} />
    </instancedMesh>
  );
}

function Halo({ mood, reduced }: { mood: Mood; reduced: boolean }) {
  const moodRef = useRef<Mood>(mood);
  const pointer = useRef({ x: 0, y: 0 });
  const root = useRef<THREE.Group>(null);
  const ringGroup = useRef<THREE.Group>(null);
  const ringMat = useRef<THREE.MeshPhysicalMaterial>(null);
  const rimMat = useRef<THREE.MeshStandardMaterial>(null);
  const diskMat = useRef<THREE.MeshStandardMaterial>(null);
  const outerMat = useRef<THREE.MeshStandardMaterial>(null);
  const tickMat = useRef<THREE.MeshStandardMaterial>(null);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const blend = useRef(mood === "day" ? 1 : 0);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = reduced ? 0 : state.clock.elapsedTime;
    const target = moodRef.current === "day" ? 1 : 0;
    blend.current = reduced ? target : THREE.MathUtils.damp(blend.current, target, 2.4, dt);
    const b = blend.current;

    if (ringMat.current) {
      ringMat.current.color.lerpColors(NIGHT.ring, DAY.ring, b);
      ringMat.current.envMapIntensity = THREE.MathUtils.lerp(1.75, 1.25, b);
    }
    if (rimMat.current) rimMat.current.color.lerpColors(NIGHT.ringDeep, DAY.ringDeep, b);
    if (diskMat.current) diskMat.current.color.lerpColors(NIGHT.disk, DAY.disk, b);
    if (outerMat.current) outerMat.current.color.lerpColors(NIGHT.ringDeep, DAY.ringDeep, b);
    if (tickMat.current) tickMat.current.color.lerpColors(NIGHT.tick, DAY.tick, b);
    if (keyLight.current) {
      keyLight.current.color.lerpColors(NIGHT.key, DAY.key, b);
      keyLight.current.intensity = THREE.MathUtils.lerp(2.6, 3.2, b);
    }
    if (rimLight.current) {
      rimLight.current.color.lerpColors(NIGHT.rim, DAY.rim, b);
      rimLight.current.intensity = THREE.MathUtils.lerp(4, 7, b);
    }

    const node = root.current;
    if (!node) return;
    const scroll = reduced ? 0 : Math.min(1.2, window.scrollY / Math.max(1, window.innerHeight));
    const px = reduced ? 0 : pointer.current.x;
    const py = reduced ? 0 : pointer.current.y;
    node.rotation.y = reduced ? -0.18 : THREE.MathUtils.damp(node.rotation.y, 0.18 + px * 0.32, 2.2, dt);
    node.rotation.x = reduced ? 0.05 : THREE.MathUtils.damp(node.rotation.x, -py * 0.22 + scroll * 0.22, 2.2, dt);
    node.position.y = (reduced ? 0 : Math.sin(t * 0.42) * 0.07) - scroll * 0.9;
    if (ringGroup.current) {
      ringGroup.current.rotation.z = -0.16 + (reduced ? 0 : Math.sin(t * 0.18) * 0.04);
    }
    // The tick bezel turns almost imperceptibly, like a watch you can't stop checking.
    const ticks = node.getObjectByName("halo-ticks");
    if (ticks) ticks.rotation.z = t * 0.035;
  });

  return (
    <>
      <ambientLight intensity={0.38} />
      <directionalLight ref={keyLight} position={[4, 5, 6]} intensity={2.4} color="#fff1cf" />
      <pointLight ref={rimLight} position={[-4.5, -1.5, 3]} intensity={4} color="#f3d9a4" distance={14} decay={2} />
      <Suspense fallback={null}>
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={11} color="#fff4d6" position={[0, 4.5, 3]} scale={[10, 2.4, 1]} />
          <Lightformer form="rect" intensity={9} color="#ffc90d" position={[-6, 1, 1]} scale={[2.6, 9, 1]} rotation={[0, Math.PI / 2, 0]} />
          <Lightformer form="rect" intensity={6} color="#c07a2a" position={[6, -1.5, 1]} scale={[2.6, 7, 1]} rotation={[0, -Math.PI / 2, 0]} />
          <Lightformer form="rect" intensity={7} color="#fff7e0" position={[3, -4, 4]} scale={[5, 0.9, 1]} />
          <Lightformer form="ring" intensity={5} color="#fff2cc" position={[0, 0, 7]} scale={4.6} />
          <Lightformer form="rect" intensity={1.6} color="#e8c88a" position={[1.5, -5.5, 2]} scale={[9, 2, 1]} rotation={[Math.PI / 2, 0, 0]} />
          <Lightformer form="rect" intensity={0.7} color="#7fd8c8" position={[-4.5, -2.5, 3.5]} scale={[5, 1.2, 1]} />
        </Environment>
      </Suspense>

      <group ref={root} rotation={[0.05, 0.18, 0]} position={[0, 0, 0]}>
        <group ref={ringGroup} rotation={[0.66, -0.3, -0.16]}>
          {/* Polished gold halo */}
          <mesh>
            <torusGeometry args={[1.62, 0.135, 64, 160]} />
            <meshPhysicalMaterial ref={ringMat} color="#ffc90d" metalness={1} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.9} />
          </mesh>
          {/* Inner bronze lip */}
          <mesh position={[0, 0, 0.1]}>
            <torusGeometry args={[1.44, 0.022, 24, 140]} />
            <meshStandardMaterial ref={rimMat} color="#c99700" metalness={1} roughness={0.3} envMapIntensity={1.2} />
          </mesh>
          {/* Eclipse disc */}
          <mesh position={[0, 0, 0.02]}>
            <circleGeometry args={[1.49, 96]} />
            <meshStandardMaterial ref={diskMat} color="#060504" roughness={0.86} metalness={0.15} />
          </mesh>
          {/* Whisper-thin outer orbit */}
          <mesh>
            <torusGeometry args={[1.9, 0.011, 12, 160]} />
            <meshStandardMaterial ref={outerMat} color="#c99700" metalness={0.95} roughness={0.28} envMapIntensity={1.2} transparent opacity={0.82} />
          </mesh>
        </group>
        <group name="halo-ticks" rotation={[0.66, -0.3, -0.16]}>
          <Ticks materialRef={tickMat} />
        </group>
      </group>

      <Dust mood={mood} reduced={reduced} />
    </>
  );
}

function Invalidator({ mood }: { mood: Mood }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [mood, invalidate]);
  return null;
}

export default function HaloScene({ mood, paused, reduced }: { mood: Mood; paused: boolean; reduced: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 7.2], fov: 36 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      frameloop={reduced ? "demand" : paused ? "never" : "always"}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    >
      <Halo mood={mood} reduced={reduced} />
      <Invalidator mood={mood} />
    </Canvas>
  );
}
