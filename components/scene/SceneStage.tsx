"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { stage } from "./stage";

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const plateFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPort;
  uniform sampler2D uValley;
  uniform vec2 uRes;
  uniform vec2 uPortRes;
  uniform vec2 uValleyRes;
  uniform vec2 uPointer;
  uniform vec2 uPan;
  uniform float uVel;
  uniform float uTime;
  uniform float uMix;
  uniform float uZoom;
  uniform float uDim;
  uniform float uAspect;

  vec2 cover(vec2 uv, vec2 tex) {
    float sa = uRes.x / max(uRes.y, 1.0);
    float ta = tex.x / max(tex.y, 1.0);
    vec2 s = vec2(1.0);
    if (sa > ta) { s.y = ta / sa; } else { s.x = sa / ta; }
    return (uv - 0.5) * s + 0.5;
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec2 uv = (vUv - 0.5) / uZoom + 0.5 + uPan;
    vec2 p = (vUv - uPointer) * vec2(uAspect, 1.0);
    float d = length(p);
    vec2 lens = normalize(vUv - uPointer + 1e-4) * smoothstep(0.26, 0.0, d) * 0.020;
    vec2 drag = vec2(0.0, clamp(-uVel, -2.5, 2.5) * -0.0018);
    vec2 warped = clamp(uv + lens + drag, 0.0, 1.0);

    vec3 a = texture2D(uPort, cover(warped, uPortRes)).rgb;
    vec3 b = texture2D(uValley, cover(warped, uValleyRes)).rgb;

    // The valley rises along a diagonal as the page descends. The rim is the
    // same light as the route line, so the handoff reads as one object.
    float edge = uv.y * 0.92 + uv.x * 0.22;
    float mask = smoothstep(uMix * 1.42 - 0.24, uMix * 1.42 + 0.24, edge);
    vec3 col = mix(b, a, mask);
    float rim = smoothstep(0.028, 0.0, abs(edge - uMix * 1.42));
    col += vec3(0.42, 0.27, 0.12) * rim * smoothstep(0.02, 0.10, uMix) * (1.0 - smoothstep(0.88, 1.0, uMix));

    float sweep = smoothstep(0.16, 0.0, abs(uv.x * 0.72 + uv.y * 0.28 - fract(uTime * 0.028) * 1.7 + 0.35));
    col += vec3(0.10, 0.068, 0.032) * sweep;

    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(lum), col, 0.26);
    col = pow(max(col, 0.0), vec3(1.10)) * 0.88;
    col = mix(vec3(0.010, 0.012, 0.014), col, 0.95);
    col += vec3(0.10, 0.065, 0.028) * smoothstep(0.55, 1.0, lum);
    col += vec3(0.06, 0.040, 0.020) * smoothstep(0.26, 0.0, d);

    col += (hash(vUv * uRes + uTime) - 0.5) * 0.045;
    float vig = smoothstep(1.05, 0.22, length(vUv - 0.5));
    col *= 0.52 + 0.48 * vig;
    col *= 1.0 - clamp(uDim, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

const lineFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uHead;
  uniform float uOpacity;
  uniform vec3 uColor;

  void main() {
    float x = vUv.x;
    float head = smoothstep(0.045, 0.0, abs(x - uHead));
    float trail = smoothstep(0.0, 0.22, uHead - x) * 0.30;
    float base = 0.30;
    float a = (base + head * 2.4 + trail) * uOpacity;
    gl_FragColor = vec4(uColor * (0.55 + head * 2.2), a);
  }
`;

const instrumentFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uMode;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uColor2;

  float band(float d, float w) { return smoothstep(w, 0.0, abs(d)); }
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float weight(float i) { return smoothstep(0.55, 0.05, abs(uMode - i)); }

  void main() {
    vec2 uv = vUv;
    float m = 0.0;

    // 0 route: map grid, one arc and a travelling node
    float grid = 0.0;
    grid += band(fract(uv.x * 24.0) - 0.5, 0.018) * 0.075;
    grid += band(fract(uv.y * 14.0) - 0.5, 0.018) * 0.075;
    float arc = 0.5 + 0.10 * sin((uv.x * 2.0 - 0.2) * 3.14159) + (uv.x - 0.5) * 0.10;
    float route = band(uv.y - arc, 0.0035) * 0.52 + grid;
    float nodeX = 0.5 + 0.38 * sin(uTime * 0.35);
    float node = smoothstep(0.035, 0.0, length(vec2(uv.x - nodeX, uv.y - (0.5 + 0.10 * sin((nodeX * 2.0 - 0.2) * 3.14159) + (nodeX - 0.5) * 0.10))));
    route += node * 0.9;
    vec2 rc = (uv - vec2(0.72, 0.52)) * vec2(1.4, 1.0);
    float rr = length(rc);
    float rings = band(fract(rr * 9.0) - 0.5, 0.018);
    float beam = smoothstep(0.20, 0.0, abs(mod(atan(rc.y, rc.x) - uTime * 0.5, 6.2831853)));
    float radar = (rings * 0.20 + beam * 0.42) * smoothstep(0.52, 0.04, rr);
    route += radar;
    m += route * weight(0.0);

    // 1 weather: contour rings and a bright cell
    vec2 p1 = (uv - vec2(0.68, 0.52)) * vec2(1.5, 1.0);
    float r1 = length(p1);
    float n1 = noise(p1 * 5.0 + uTime * 0.04);
    float rings = abs(sin(r1 * 70.0 + n1 * 3.0));
    float weather = smoothstep(0.18, 0.0, rings) * 0.34 * smoothstep(0.66, 0.08, r1);
    weather += smoothstep(0.16, 0.0, r1) * 0.30;
    m += weather * weight(1.0);

    // 2 counterparty: lattice, links and a scan line
    vec2 g = fract(uv * vec2(20.0, 11.0)) - 0.5;
    float dots = smoothstep(0.10, 0.02, length(g)) * 0.55;
    float links = band(fract(uv.y * 11.0) - 0.5, 0.005) * 0.18;
    float scan = band(uv.x - fract(uTime * 0.07), 0.004) * 0.30;
    float graph = (dots + links + scan) * step(0.30, uv.x) * step(uv.y, 0.80);
    m += graph * weight(2.0);

    // 3 price: ribbon between two waves and a moving read head
    float top = 0.58 + 0.05 * sin(uv.x * 10.0 + uTime * 0.25);
    float bot = top - 0.09 - 0.03 * sin(uv.x * 6.0 - uTime * 0.2);
    float inBand = step(bot, uv.y) * step(uv.y, top);
    float edge = band(uv.y - top, 0.0035) + band(uv.y - bot, 0.0035);
    float readX = 0.5 + 0.35 * sin(uTime * 0.4);
    float readY = 0.58 + 0.05 * sin(readX * 10.0 + uTime * 0.25);
    float read = smoothstep(0.035, 0.0, length(vec2(uv.x - readX, uv.y - readY))) * 0.9;
    float price = inBand * 0.18 + edge * 0.50 + read;
    m += price * weight(3.0) * step(0.34, uv.x);

    // 4 power: 24 bars and a sweep
    float col = floor(uv.x * 24.0);
    float h = 0.06 + 0.22 * abs(sin(col * 12.9898 + 1.3));
    float bar = step(0.5, fract(uv.x * 24.0)) * step(0.5 - h * 0.5, uv.y) * step(uv.y, 0.5 + h * 0.5);
    float bars = bar * (0.22 + 0.14 * step(0.5, hash(vec2(col, 1.0))));
    float sweep = band(uv.x - fract(uTime * 0.06), 0.003) * 0.32;
    m += (bars + sweep * bar) * weight(4.0);

    float side = smoothstep(0.16, 0.40, uv.x);
    float pulse = 0.86 + 0.14 * sin(uTime * 1.4);
    float alpha = m * uOpacity * side * pulse;
    vec3 tint = mix(uColor, uColor2, weight(1.0) * 0.85 + weight(2.0) * 0.55);
    gl_FragColor = vec4(tint * (1.0 + m * 2.0), alpha);
  }
`;

const glowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const glowFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.05, d);
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

const particleVertex = /* glsl */ `
  attribute float aT;
  varying float vPulse;
  uniform float uHead;
  void main() {
    float d = abs(aT - uHead);
    vPulse = smoothstep(0.075, 0.0, d);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = 2.6 + vPulse * 10.0;
    gl_Position = projectionMatrix * mv;
  }
`;

const particleFragment = /* glsl */ `
  precision highp float;
  varying float vPulse;
  uniform vec3 uColor;
  uniform float uOpacity;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = smoothstep(1.0, 0.0, d);
    gl_FragColor = vec4(uColor, a * (0.22 + vPulse * 1.1) * uOpacity);
  }
`;

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return reduced;
}

function StageScene({ small }: { small: boolean }) {
  const { size, viewport } = useThree();
  const urls = small
    ? ["/scene/port-tall.webp", "/scene/valley-tall.webp"]
    : ["/scene/port-wide.webp", "/scene/valley-wide.webp"];
  const [port, valley] = useLoader(THREE.TextureLoader, urls);
  const plateMat = useRef<THREE.ShaderMaterial>(null);
  const lineMat = useRef<THREE.ShaderMaterial>(null);
  const glowMat = useRef<THREE.ShaderMaterial>(null);
  const instrumentMat = useRef<THREE.ShaderMaterial>(null);
  const particleMat = useRef<THREE.ShaderMaterial>(null);
  const lineGroup = useRef<THREE.Group>(null);
  const head = useRef<THREE.Mesh>(null);
  const cursor = useRef<THREE.Mesh>(null);
  const intro = useRef(0);
  const pointer = useMemo(() => new THREE.Vector2(0.5, 0.5), []);
  const headPoint = useMemo(() => new THREE.Vector3(), []);

  const textures = useMemo(() => {
    for (const tex of [port, valley]) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.needsUpdate = true;
    }
    return { port, valley };
  }, [port, valley]);

  const plateUniforms = useMemo(
    () => ({
      uPort: { value: textures.port },
      uValley: { value: textures.valley },
      uRes: { value: new THREE.Vector2(1, 1) },
      uPortRes: { value: new THREE.Vector2(textures.port.image.width, textures.port.image.height) },
      uValleyRes: { value: new THREE.Vector2(textures.valley.image.width, textures.valley.image.height) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPan: { value: new THREE.Vector2(0, 0) },
      uVel: { value: 0 },
      uTime: { value: 0 },
      uMix: { value: 0 },
      uZoom: { value: 1.04 },
      uDim: { value: 0 },
      uAspect: { value: 1 },
    }),
    [textures],
  );

  const instrumentUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMode: { value: 0 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color("#e8b36a") },
      uColor2: { value: new THREE.Color("#8fa3ad") },
    }),
    [],
  );
  const particleUniforms = useMemo(
    () => ({
      uHead: { value: 0.1 },
      uOpacity: { value: 1 },
      uColor: { value: new THREE.Color("#ffe2b0") },
    }),
    [],
  );
  const glowUniforms = useMemo(
    () => ({
      uHead: { value: 0.1 },
      uOpacity: { value: 0.2 },
      uColor: { value: new THREE.Color("#e8b36a") },
    }),
    [],
  );
  const lineUniforms = useMemo(
    () => ({
      uHead: { value: 0.1 },
      uOpacity: { value: 0.95 },
      uColor: { value: new THREE.Color("#f4c987") },
    }),
    [],
  );
  const headUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#fff1d6") },
      uOpacity: { value: 0.9 },
    }),
    [],
  );
  const cursorUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#e8b36a") },
      uOpacity: { value: 0.22 },
    }),
    [],
  );
  const pointerTarget = useMemo(() => new THREE.Vector2(0.5, 0.5), []);

  const { curve, tube, glowTube } = useMemo(() => {
    const w = Math.max(viewport.width, 1);
    const h = Math.max(viewport.height, 1);
    const points = [
      new THREE.Vector3(-0.47 * w, -0.30 * h, 0),
      new THREE.Vector3(-0.20 * w, -0.14 * h, 0),
      new THREE.Vector3(0.12 * w, -0.08 * h, 0),
      new THREE.Vector3(0.35 * w, -0.02 * h, 0),
      new THREE.Vector3(0.47 * w, 0.04 * h, 0),
    ];
    const c = new THREE.CatmullRomCurve3(points);
    const radius = Math.max(h * 0.0021, 0.003);
    return {
      curve: c,
      tube: new THREE.TubeGeometry(c, 240, radius, 8, false),
      glowTube: new THREE.TubeGeometry(c, 160, radius * 5, 8, false),
    };
  }, [viewport.width, viewport.height]);

  const particleGeo = useMemo(() => {
    const count = 320;
    const positions = new Float32Array(count * 3);
    const ts = new Float32Array(count);
    const point = new THREE.Vector3();
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1);
      curve.getPointAt(t, point);
      positions[index * 3] = point.x;
      positions[index * 3 + 1] = point.y;
      positions[index * 3 + 2] = 0.03 + (index % 7) * 0.002;
      ts[index] = t;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aT", new THREE.BufferAttribute(ts, 1));
    return geometry;
  }, [curve]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      stage.pointerU = event.clientX / Math.max(window.innerWidth, 1);
      stage.pointerV = 1 - event.clientY / Math.max(window.innerHeight, 1);
      stage.pointerX = stage.pointerU - 0.5;
      stage.pointerY = stage.pointerV - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = () => {
      intro.current = Math.min(1, (performance.now() - start) / 2300);
      if (intro.current < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    pointerTarget.set(stage.pointerU, stage.pointerV);
    pointer.lerp(pointerTarget, 1 - Math.pow(0.001, delta));

    if (plateMat.current) {
      const u = plateMat.current.uniforms;
      u.uRes.value.set(size.width, size.height);
      u.uAspect.value = size.width / Math.max(size.height, 1);
      u.uTime.value = t;
      u.uPointer.value.copy(pointer);
      u.uVel.value += (stage.scrollVel - u.uVel.value) * 0.08;
      u.uPan.value.x += (stage.pointerX * 0.014 - u.uPan.value.x) * 0.04;
      u.uPan.value.y += (stage.pointerY * 0.009 - u.uPan.value.y) * 0.04;
      u.uMix.value = stage.valley;
      u.uDim.value += (stage.dark - u.uDim.value) * 0.14;
      const zoom = 1.04 + stage.hero * 0.16 - stage.valley * 0.08;
      u.uZoom.value += (zoom - u.uZoom.value) * 0.05;
    }
    stage.scrollVel *= 0.9;

    const lineHead = Math.min(1, Math.max(intro.current * 0.94, 0.08 + stage.hero * 0.92));
    if (lineMat.current) {
      lineMat.current.uniforms.uHead.value = lineHead;
      lineMat.current.uniforms.uOpacity.value = 0.98 * (1 - stage.valley * 0.9) * (1 - stage.dark * 0.42);
    }
    if (glowMat.current) {
      glowMat.current.uniforms.uHead.value = lineHead;
      glowMat.current.uniforms.uOpacity.value = 0.24 * (1 - stage.valley * 0.9) * (1 - stage.dark * 0.42);
    }
    if (particleMat.current) {
      particleMat.current.uniforms.uHead.value = lineHead;
      particleMat.current.uniforms.uOpacity.value = 1 - stage.valley * 0.95;
    }

    if (instrumentMat.current) {
      instrumentMat.current.uniforms.uTime.value = t;
      instrumentMat.current.uniforms.uMode.value += (stage.mode - instrumentMat.current.uniforms.uMode.value) * 0.08;
      instrumentMat.current.uniforms.uOpacity.value += (stage.instrument - instrumentMat.current.uniforms.uOpacity.value) * 0.06;
    }

    if (lineGroup.current) {
      lineGroup.current.position.x += (stage.pointerX * 0.10 - lineGroup.current.position.x) * 0.05;
      lineGroup.current.position.y += (stage.pointerY * 0.06 - lineGroup.current.position.y) * 0.05;
    }

    if (head.current && curve) {
      curve.getPointAt(lineHead, headPoint);
      head.current.position.copy(headPoint);
      const s = 0.14 + Math.sin(t * 2.2) * 0.018;
      head.current.scale.setScalar(s);
      head.current.visible = stage.valley < 0.9;
    }

    if (cursor.current) {
      cursor.current.position.x = (pointer.x - 0.5) * viewport.width;
      cursor.current.position.y = (pointer.y - 0.5) * viewport.height;
    }
  });

  return (
    <group>
      <mesh scale={[viewport.width, viewport.height, 1]} position={[0, 0, 0]}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          ref={plateMat}
          vertexShader={vertex}
          fragmentShader={plateFragment}
          uniforms={plateUniforms}
          depthWrite={false}
        />
      </mesh>

      <mesh scale={[viewport.width, viewport.height, 1]} position={[0, 0, 0.1]}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          ref={instrumentMat}
          vertexShader={vertex}
          fragmentShader={instrumentFragment}
          uniforms={instrumentUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <group ref={lineGroup} position={[0, 0, 0.2]}>
        <mesh geometry={glowTube}>
          <shaderMaterial
            ref={glowMat}
            vertexShader={vertex}
            fragmentShader={lineFragment}
            uniforms={glowUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh geometry={tube}>
          <shaderMaterial
            ref={lineMat}
            vertexShader={vertex}
            fragmentShader={lineFragment}
            uniforms={lineUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <points geometry={particleGeo} frustumCulled={false}>
          <shaderMaterial
            ref={particleMat}
            vertexShader={particleVertex}
            fragmentShader={particleFragment}
            uniforms={particleUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
        <mesh ref={head} position={[0, 0, 0.02]}>
          <circleGeometry args={[1, 24]} />
          <shaderMaterial
            vertexShader={glowVertex}
            fragmentShader={glowFragment}
            uniforms={headUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      <mesh ref={cursor} position={[0, 0, 0.3]}>
        <planeGeometry args={[0.55, 0.55]} />
        <shaderMaterial
          vertexShader={glowVertex}
          fragmentShader={glowFragment}
          uniforms={cursorUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export default function SceneStage() {
  const reduced = useReducedMotion();
  const [small, setSmall] = useState(false);

  useEffect(() => {
    setSmall(window.innerWidth < 768);
  }, []);

  if (reduced) return null;

  return (
    <div className="scene-stage" aria-hidden>
      <Canvas
        dpr={small ? [1, 1.25] : [1, 1.6]}
        gl={{ alpha: true, antialias: false, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
      >
        <Suspense fallback={null}>
          <StageScene small={small} />
        </Suspense>
      </Canvas>
    </div>
  );
}
