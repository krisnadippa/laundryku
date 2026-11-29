"use client";

import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import type { Group, Mesh } from "three";

const BODY = "#ffffff";
const BODY_SHADE = "#f1efec";
const TOP_CAP = "#fdbcb4";
const GLASS = "#add8e6";
const DRUM = "#5b6b7f";
const DARK = "#1c1917";

/**
 * Mesin cuci kartun: bodi membulat, pintu kaca besar, panel kendali,
 * dan gelembung deterjen yang mengambang.
 */
export function Washer({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const group = useRef<Group>(null);
  const bubbles = useRef<Mesh[]>([]);

  const bubbleSpecs = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        x: -0.75 + (i % 3) * 0.62 + (i % 2) * 0.14,
        y: 2.78 + Math.floor(i / 3) * 0.34,
        z: 0.2 + (i % 4) * 0.22,
        r: 0.045 + ((i * 7) % 5) * 0.016,
        speed: 0.22 + ((i * 3) % 4) * 0.05,
      })),
    [],
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current && !reducedMotion) {
      group.current.position.y = Math.sin(t * 0.9) * 0.035;
      group.current.rotation.y = Math.sin(t * 0.45) * 0.06;
    }
    bubbles.current.forEach((mesh, i) => {
      if (!mesh) return;
      const spec = bubbleSpecs[i];
      if (reducedMotion) {
        mesh.position.y = spec.y;
        return;
      }
      const span = 1.05;
      const progress = ((t * spec.speed + i * 0.37) % 1) * span;
      mesh.position.y = spec.y + progress;
      mesh.position.x = spec.x + Math.sin(t * 1.4 + i) * 0.06;
      const fade = Math.sin((progress / span) * Math.PI);
      mesh.scale.setScalar(0.6 + fade * 0.55);
    });
  });

  return (
    <group ref={group} position={[-1.15, 0, 0]}>
      {/* Kaki */}
      {[
        [-0.82, 0.08, 0.55],
        [0.82, 0.08, 0.55],
        [-0.82, 0.08, -0.55],
        [0.82, 0.08, -0.55],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.11, 0.13, 0.18, 16]} />
          <meshStandardMaterial color={BODY_SHADE} roughness={0.7} />
        </mesh>
      ))}

      {/* Bodi utama */}
      <RoundedBox args={[2.2, 2.4, 1.6]} radius={0.16} smoothness={4} position={[0, 1.38, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={BODY} roughness={0.55} metalness={0.02} />
      </RoundedBox>

      {/* Tutup atas berwarna */}
      <RoundedBox args={[2.26, 0.26, 1.66]} radius={0.12} smoothness={4} position={[0, 2.62, 0]} castShadow>
        <meshStandardMaterial color={TOP_CAP} roughness={0.6} />
      </RoundedBox>

      {/* Panel kendali */}
      <RoundedBox args={[1.86, 0.36, 0.12]} radius={0.06} smoothness={3} position={[0, 2.26, 0.79]} castShadow>
        <meshStandardMaterial color={BODY_SHADE} roughness={0.7} />
      </RoundedBox>

      {/* Layar digital */}
      <RoundedBox args={[0.52, 0.2, 0.08]} radius={0.04} smoothness={3} position={[0.52, 2.26, 0.86]}>
        <meshStandardMaterial color={DARK} roughness={0.4} emissive="#0f172a" emissiveIntensity={0.4} />
      </RoundedBox>

      {/* Tombol */}
      {[
        [-0.62, "#98ff98"],
        [-0.4, "#add8e6"],
        [-0.18, "#fdbcb4"],
      ].map(([x, color], i) => (
        <mesh key={i} position={[x as number, 2.26, 0.87]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.07, 16]} />
          <meshStandardMaterial color={color as string} roughness={0.5} />
        </mesh>
      ))}

      {/* Cakram drum */}
      <mesh position={[0, 1.3, 0.76]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.66, 0.66, 0.06, 40]} />
        <meshStandardMaterial color={DRUM} roughness={0.5} />
      </mesh>

      {/* Kaca pintu */}
      <mesh position={[0, 1.3, 0.86]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.05, 40]} />
        <meshStandardMaterial color={GLASS} transparent opacity={0.72} roughness={0.15} metalness={0.05} />
      </mesh>

      {/* Cincin pintu */}
      <mesh position={[0, 1.3, 0.89]} castShadow>
        <torusGeometry args={[0.7, 0.085, 16, 48]} />
        <meshStandardMaterial color={BODY} roughness={0.45} />
      </mesh>

      {/* Gagang pintu */}
      <RoundedBox args={[0.13, 0.36, 0.14]} radius={0.05} smoothness={3} position={[0.66, 1.3, 0.94]} castShadow>
        <meshStandardMaterial color="#f97316" roughness={0.45} />
      </RoundedBox>

      {/* Gelembung deterjen */}
      {bubbleSpecs.map((spec, i) => (
        <mesh
          key={i}
          ref={(node) => {
            bubbles.current[i] = node as Mesh;
          }}
          position={[spec.x, spec.y, spec.z]}
        >
          <sphereGeometry args={[spec.r, 16, 16]} />
          <meshStandardMaterial
            color="#dff1fb"
            emissive="#bfe4f7"
            emissiveIntensity={0.45}
            transparent
            opacity={0.9}
            roughness={0.05}
            metalness={0.05}
          />
        </mesh>
      ))}
    </group>
  );
}
