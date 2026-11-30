"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { stage } from "./stage";

const ribbonVertex = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;

  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(p.x * 2.6 + uTime * 0.18 + uPhase) * 0.10;
    p.y += cos(p.x * 1.8 - uTime * 0.14 + uPhase) * 0.08;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const ribbonFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uPhase;
  uniform float uIntensity;
  uniform float uWarm;
  uniform float uSeed;
  uniform vec3 uCold;
  uniform vec3 uBright;
  uniform vec3 uAccent;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 3; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * vec2(2.2, 1.2);
    float t = uTime * 0.075 + uSeed;
    float q = fbm(p + vec2(t, t * 0.55));
    float n = fbm(p * 1.4 + vec2(q * 1.2, -t * 0.8));
    float band = 0.5 + 0.5 * smoothstep(0.22, 0.8, n);
    float edge = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
    float endFade = smoothstep(0.0, 0.14, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x));

    vec3 col = mix(uCold, uBright, smoothstep(0.14, 0.86, n));
    float warm = uWarm > 0.0 ? min(uWarm, 1.0) : 0.0;
    col = mix(col, uAccent, warm * smoothstep(0.5, 0.95, n + q * 0.4));
    col *= 1.0 + n * 0.9;

    gl_FragColor = vec4(col * 0.75, band * edge * endFade * uIntensity * 0.24);
  }
`;

const dustVertex = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  varying float vTwinkle;

  void main() {
    vTwinkle = 0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 40.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = 1.2 + aSeed * 2.4;
    gl_Position = projectionMatrix * mv;
  }
`;

const dustFragment = /* glsl */ `
  precision highp float;
  varying float vTwinkle;
  uniform float uIntensity;
  uniform vec3 uColor;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    gl_FragColor = vec4(uColor, a * vTwinkle * uIntensity * 0.55);
  }
`;

const RIBBONS: Array<{
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  phase: number;
  seed: number;
  warm: number;
}> = [
  { position: [0, 0.35, -3.2], rotation: [0, 0, 0.06], scale: [20, 10, 1], phase: 0.0, seed: 0.0, warm: 0.08 },
  { position: [-1.8, 0.8, -1.8], rotation: [0.1, 0.18, -0.24], scale: [16, 8, 1], phase: 1.7, seed: 1.3, warm: 0.22 },
  { position: [1.9, -0.35, -0.9], rotation: [-0.12, -0.2, 0.28], scale: [14, 7, 1], phase: 3.1, seed: 2.6, warm: 0.1 },
  { position: [0.2, -1.0, 0.1], rotation: [0.18, 0.1, -0.08], scale: [12, 5, 1], phase: 4.4, seed: 3.9, warm: 0.36 },
];

function Ribbon({
  position,
  rotation,
  scale,
  phase,
  seed,
  warm,
  uniforms,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  phase: number;
  seed: number;
  warm: number;
  uniforms: {
    uTime: { value: number };
    uIntensity: { value: number };
    uWarm: { value: number };
    uCold: { value: THREE.Color };
    uBright: { value: THREE.Color };
    uAccent: { value: THREE.Color };
  };
}) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const local = useMemo(
    () => ({
      uTime: uniforms.uTime,
      uIntensity: uniforms.uIntensity,
      uWarm: uniforms.uWarm,
      uCold: uniforms.uCold,
      uBright: uniforms.uBright,
      uAccent: uniforms.uAccent,
      uPhase: { value: phase },
      uSeed: { value: seed },
    }),
    [uniforms, phase, seed],
  );

  useFrame((state) => {
    if (!material.current) return;
    const current = material.current.uniforms.uIntensity.value;
    material.current.uniforms.uIntensity.value = current + (stage.aurora - current) * 0.06;
    material.current.uniforms.uTime.value = state.clock.elapsedTime;
    material.current.uniforms.uWarm.value = uniforms.uWarm.value;
  });

  return (
    <mesh position={position} rotation={rotation} scale={scale}>
      <planeGeometry args={[1, 1, 64, 32]} />
      <shaderMaterial
        ref={material}
        vertexShader={ribbonVertex}
        fragmentShader={ribbonFragment}
        uniforms={local}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function Dust() {
  const { positions, seeds } = useMemo(() => {
    const count = 520;
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 7 - 1;
      seeds[i] = Math.random();
    }
    return { positions, seeds };
  }, []);

  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uColor: { value: new THREE.Color("#bfeee4") },
    }),
    [],
  );

  useFrame((state) => {
    if (material.current) {
      material.current.uniforms.uTime.value = state.clock.elapsedTime;
      const current = material.current.uniforms.uIntensity.value;
      material.current.uniforms.uIntensity.value = current + (stage.aurora * 0.8 - current) * 0.06;
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        vertexShader={dustVertex}
        fragmentShader={dustFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default function Aurora() {
  const group = useRef<THREE.Group>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uWarm: { value: 0 },
      uCold: { value: new THREE.Color("#134c55") },
      uBright: { value: new THREE.Color("#7fd8ca") },
      uAccent: { value: new THREE.Color("#e8b36a") },
    }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    uniforms.uTime.value = t;
    uniforms.uIntensity.value = stage.aurora;

    const warmTarget = Number.isFinite(stage.mode)
      ? THREE.MathUtils.smoothstep(stage.mode, 2.2, 4.2) * 0.85
      : 0;
    uniforms.uWarm.value += (warmTarget - uniforms.uWarm.value) * 0.04;

    if (group.current) {
      const drift = stage.mode;
      group.current.rotation.z = Math.sin(t * 0.045) * 0.055 + drift * 0.015;
      group.current.rotation.x = Math.sin(t * 0.035) * 0.025 + drift * 0.012;
      group.current.position.x += (Math.sin(drift * 0.9) * 0.35 - group.current.position.x) * 0.02;
      group.current.position.y += (0.12 + Math.cos(drift * 0.7) * 0.20 - group.current.position.y) * 0.02;
    }
  });

  return (
    <group ref={group}>
      {RIBBONS.map((ribbon, index) => (
        <Ribbon key={index} {...ribbon} uniforms={uniforms} />
      ))}
      <Dust />
    </group>
  );
}
