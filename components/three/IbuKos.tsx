"use client";

import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { Quaternion, Vector3 } from "three";
import type { Group, Mesh } from "three";

const SKIN = "#f3c9a3";
const HIJAB = "#c9b8f0";
const DRESS = "#fff4e6";
const APRON = "#fdbcb4";
const BASKET = "#e0a86c";

type Vec3 = [number, number, number];

/** Menoriented sebuah mesh (sumbu Y) dari titik `from` ke titik `to`. */
function Limb({
  from,
  to,
  radius,
  color,
}: {
  from: Vec3;
  to: Vec3;
  radius: number;
  color: string;
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const dir = new Vector3().subVectors(b, a);
    const len = dir.length();
    return {
      position: a.clone().add(b).multiplyScalar(0.5).toArray() as Vec3,
      quaternion: new Quaternion().setFromUnitVectors(
        new Vector3(0, 1, 0),
        dir.normalize(),
      ),
      length: len,
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} castShadow>
      <capsuleGeometry args={[radius, length, 6, 16]} />
      <meshStandardMaterial color={color} roughness={0.65} />
    </mesh>
  );
}

/**
 * Karakter "Ibu Kos" kartun: kerudung, apron, dan keranjang cucian.
 * Semua geometri primitif — tidak butuh file model eksternal.
 */
export function IbuKos({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const group = useRef<Group>(null);
  const head = useRef<Group>(null);
  const basket = useRef<Group>(null);
  const eyes = useRef<Mesh[]>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (reducedMotion) return;

    if (group.current) {
      group.current.rotation.y = -0.24 + Math.sin(t * 0.7) * 0.06;
      group.current.position.y = Math.sin(t * 1.1) * 0.022;
    }
    if (head.current) {
      head.current.rotation.z = Math.sin(t * 0.8) * 0.04;
      head.current.position.y = 1.9 + Math.sin(t * 1.1 + 0.6) * 0.018;
    }
    if (basket.current) {
      basket.current.rotation.z = Math.sin(t * 1.4 + 1.2) * 0.025;
    }

    // Kedip sesekali.
    const blink = t % 4.3;
    const lid = blink < 0.13 ? 0.12 : 1;
    eyes.current.forEach((eye) => {
      if (eye) eye.scale.y = lid;
    });
  });

  return (
    <group ref={group} position={[1.18, 0, 0.12]} scale={1.1}>
      {/* Kaki & sepatu */}
      <Limb from={[-0.15, 0.64, 0]} to={[-0.15, 0.1, 0.02]} radius={0.115} color="#3f4c63" />
      <Limb from={[0.15, 0.64, 0]} to={[0.15, 0.1, 0.02]} radius={0.115} color="#3f4c63" />
      <RoundedBox args={[0.26, 0.14, 0.36]} radius={0.06} smoothness={3} position={[-0.15, 0.06, 0.07]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[0.26, 0.14, 0.36]} radius={0.06} smoothness={3} position={[0.15, 0.06, 0.07]} castShadow>
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </RoundedBox>

      {/* Baju */}
      <RoundedBox args={[0.82, 1.0, 0.56]} radius={0.22} smoothness={4} position={[0, 1.08, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={DRESS} roughness={0.7} />
      </RoundedBox>

      {/* Apron */}
      <RoundedBox args={[0.62, 0.66, 0.1]} radius={0.05} smoothness={3} position={[0, 0.94, 0.29]} castShadow>
        <meshStandardMaterial color={APRON} roughness={0.75} />
      </RoundedBox>
      {/* Kancing apron */}
      <mesh position={[0, 1.12, 0.35]}>
        <sphereGeometry args={[0.035, 12, 12]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>

      {/* Lengan (lengan baju panjang + tangan) */}
      <Limb from={[-0.38, 1.42, 0.02]} to={[-0.34, 1.02, 0.5]} radius={0.098} color={DRESS} />
      <Limb from={[0.38, 1.42, 0.02]} to={[0.34, 1.02, 0.5]} radius={0.098} color={DRESS} />
      <mesh position={[-0.335, 1.0, 0.53]} castShadow>
        <sphereGeometry args={[0.105, 16, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.6} />
      </mesh>
      <mesh position={[0.335, 1.0, 0.53]} castShadow>
        <sphereGeometry args={[0.105, 16, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.6} />
      </mesh>

      {/* Kepala + kerudung */}
      <group ref={head} position={[0, 1.9, 0]}>
        {/* Wajah */}
        <mesh castShadow>
          <sphereGeometry args={[0.38, 32, 28]} />
          <meshStandardMaterial color={SKIN} roughness={0.65} />
        </mesh>

        {/*
          Kerudung: bola dengan celah di depan (phi 0 = arah +Z) sehingga
          wajah tetap terlihat, dipusatkan sedikit ke belakang.
        */}
        <mesh position={[0, 0.03, -0.04]} castShadow>
          <sphereGeometry
            args={[0.44, 40, 32, 1.05, Math.PI * 2 - 2.1, 0, Math.PI * 0.62]}
          />
          <meshStandardMaterial color={HIJAB} roughness={0.85} side={2} />
        </mesh>

        {/* Kain kerudung yang jatuh ke bahu — LETUS di belakang wajah */}
        <mesh position={[0, -0.5, -0.14]} castShadow>
          <cylinderGeometry args={[0.37, 0.19, 0.5, 32, 1, true]} />
          <meshStandardMaterial color={HIJAB} roughness={0.85} side={2} />
        </mesh>

        {/* Mata */}
        {[-0.135, 0.135].map((x, i) => (
          <mesh
            key={i}
            ref={(node) => {
              eyes.current[i] = node as Mesh;
            }}
            position={[x, 0.05, 0.36]}
          >
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshStandardMaterial color="#2f2a26" roughness={0.35} />
          </mesh>
        ))}

        {/* Pipi merona */}
        {[-0.235, 0.235].map((x, i) => (
          <mesh key={i} position={[x, -0.05, 0.32]} scale={[1, 0.66, 0.35]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial color="#f7a9a0" roughness={0.8} />
          </mesh>
        ))}

        {/* Senyum (setengah lingkaran menghadap bawah) */}
        <mesh position={[0, -0.11, 0.352]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[0.085, 0.022, 10, 26, Math.PI]} />
          <meshStandardMaterial color="#a8433a" roughness={0.55} />
        </mesh>
      </group>

      {/* Keranjang cucian */}
      <group ref={basket} position={[0, 0.84, 0.6]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.33, 0.26, 0.4, 28]} />
          <meshStandardMaterial color={BASKET} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.33, 0.032, 10, 28]} />
          <meshStandardMaterial color="#c98a4b" roughness={0.75} />
        </mesh>
        {/* tumpukan cucian */}
        <mesh position={[-0.14, 0.23, 0.02]} scale={[1, 0.62, 1]} castShadow>
          <sphereGeometry args={[0.16, 18, 18]} />
          <meshStandardMaterial color="#98ff98" roughness={0.85} />
        </mesh>
        <mesh position={[0.11, 0.25, 0.07]} scale={[1, 0.62, 1]} castShadow>
          <sphereGeometry args={[0.16, 18, 18]} />
          <meshStandardMaterial color="#add8e6" roughness={0.85} />
        </mesh>
        <mesh position={[0.0, 0.19, -0.05]} scale={[1, 0.62, 1]} castShadow>
          <sphereGeometry args={[0.15, 18, 18]} />
          <meshStandardMaterial color="#fdbcb4" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
