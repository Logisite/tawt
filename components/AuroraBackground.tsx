"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Domain-warped fBm gradient. The mouse shifts the warp field, not the whole
// image, which is what gives the liquid/aurora movement.
const fragment = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uRes;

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
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
void main() {
  vec2 p = vUv * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  float t = uTime * 0.045;
  vec2 m = (uMouse - 0.5) * 0.9;
  vec2 q = vec2(fbm(p * 1.35 + t + m), fbm(p * 1.35 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p * 1.7 + q * 1.6 + t * 1.1), fbm(p * 1.7 + q * 1.6 + vec2(2.7, 8.3)));
  float f = fbm(p + r * 1.25);

  vec3 blue = vec3(0.16, 0.36, 0.78);
  vec3 violet = vec3(0.42, 0.27, 0.72);
  vec3 amber = vec3(0.95, 0.56, 0.24);
  vec3 col = mix(blue, violet, smoothstep(0.22, 0.72, f));
  col = mix(col, amber, smoothstep(0.58, 0.96, q.x + f * 0.28));

  // Fine grain prevents banding on a near-black display.
  float grain = (hash(vUv * uRes + uTime) - 0.5) * 0.025;
  vec3 outColor = col * 0.62 + grain;
  // Alpha follows luminance, so dark regions stay transparent over #08090a.
  float alpha = clamp(length(col) * 0.42, 0.0, 0.42);
  gl_FragColor = vec4(outColor, alpha);
}`;

function GradientPlane() {
  const material = useRef<THREE.ShaderMaterial>(null);
  const target = useRef(new THREE.Vector2(0.5, 0.5));
  const { viewport, size } = useThree();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uRes: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  );

  useEffect(() => {
    const move = (event: PointerEvent) => {
      target.current.set(event.clientX / size.width, 1 - event.clientY / size.height);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [size.width, size.height]);

  useFrame((_, delta) => {
    if (!material.current) return;
    uniforms.uTime.value += Math.min(delta, 0.05);
    uniforms.uRes.value.set(size.width, size.height);
    uniforms.uMouse.value.lerp(target.current, 0.09);
  });

  return (
    <mesh scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}

export default function AuroraBackground() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  if (reduced) {
    return (
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 20% 30%, rgba(41,78,160,0.30), transparent 70%), radial-gradient(55% 50% at 80% 55%, rgba(130,69,184,0.24), transparent 70%), radial-gradient(45% 40% at 45% 85%, rgba(196,112,48,0.18), transparent 70%)",
        }}
      />
    );
  }

  return (
    <Canvas
      className="absolute inset-0"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      <GradientPlane />
    </Canvas>
  );
}
