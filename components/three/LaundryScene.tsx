"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { Suspense, useRef } from "react";
import type { Group } from "three";
import { IbuKos } from "./IbuKos";
import { Washer } from "./Washer";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Grup utama: mengikuti pointer mouse untuk efek parallax yang lembut. */
function Stage({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current || reducedMotion) return;
    const { x, y } = state.pointer;
    group.current.rotation.y += (x * 0.18 - group.current.rotation.y) * 0.05;
    group.current.rotation.x += (-y * 0.08 - group.current.rotation.x) * 0.05;
  });

  return (
    <group ref={group}>
      <Washer reducedMotion={reducedMotion} />
      <IbuKos reducedMotion={reducedMotion} />
    </group>
  );
}

export function LaundryScene() {
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 2.35, 8.6], fov: 32 }}
      gl={{ alpha: true, antialias: true }}
      onCreated={({ gl, camera }) => {
        // Fokuskan ke tengah subjek (bodi washer + karakter), bukan titik asal.
        camera.lookAt(0, 1.45, 0);
        gl.domElement.setAttribute("role", "img");
        gl.domElement.setAttribute(
          "aria-label",
          "Ilustrasi 3D: mesin cuci kartun berjalan dan seorang Ibu Kos sambil membawa keranjang cucian.",
        );
      }}
      fallback={
        <div className="flex h-full w-full items-center justify-center rounded-card bg-primary-soft text-sm font-semibold text-primary">
          Ilustrasi 3D tidak tersedia di browser ini.
        </div>
      }
    >
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#ffffff", "#fde8d7", 0.5]} />
      <directionalLight
        position={[4.5, 7, 5]}
        intensity={1.7}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
      />
      <directionalLight position={[-5, 3, -4]} intensity={0.45} color="#cfe4ff" />

      <Suspense fallback={null}>
        <Stage reducedMotion={reducedMotion} />
      </Suspense>

      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.32}
        scale={11}
        blur={2.6}
        far={3.5}
        resolution={512}
        color="#7c5f43"
      />
    </Canvas>
  );
}
