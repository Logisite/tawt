"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { stage } from "./stage";

function roundedRect(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, Math.min(width, height) / 2);
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export default function GlassPanel({
  kind,
  radius,
  tint,
}: {
  kind: "nav" | "glass";
  radius: number;
  tint: string;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const key = useRef("");
  const { size, viewport } = useThree();

  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tint),
        roughness: kind === "nav" ? 0.42 : 0.52,
        metalness: 0,
        transmission: kind === "nav" ? 0.62 : 0.72,
        thickness: 0.9,
        ior: 1.42,
        clearcoat: 1,
        clearcoatRoughness: 0.24,
        attenuationColor: new THREE.Color("#7fd8ca"),
        attenuationDistance: 2.4,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
        envMapIntensity: 0.7,
      }),
    [kind, tint],
  );

  useFrame(() => {
    const target = kind === "nav" ? 1 : stage.glass;
    material.opacity += (target - material.opacity) * 0.08;
    const rect = kind === "nav" ? stage.navRect : stage.glassRect;
    if (!mesh.current) return;
    const visible = Boolean(rect) && (kind === "nav" || material.opacity > 0.01);
    mesh.current.visible = visible;
    if (!rect) return;

    const z = kind === "nav" ? 0.35 : 0.25;
    const factor = (5 - z) / 5;
    const worldW = viewport.width * factor;
    const worldH = viewport.height * factor;
    const w = (rect.w / size.width) * worldW;
    const h = (rect.h / size.height) * worldH;
    const r = (radius / size.width) * worldW;
    const geometryKey = `${w.toFixed(2)}:${h.toFixed(2)}:${r.toFixed(2)}`;

    if (geometryKey !== key.current) {
      mesh.current.geometry.dispose();
      mesh.current.geometry = new THREE.ShapeGeometry(roundedRect(w, h, r), 18);
      key.current = geometryKey;
    }

    mesh.current.position.x = ((rect.x + rect.w / 2) / size.width - 0.5) * worldW;
    mesh.current.position.y = (0.5 - (rect.y + rect.h / 2) / size.height) * worldH;
    mesh.current.position.z = z;
  });

  return <mesh ref={mesh} material={material} visible={false} />;
}
