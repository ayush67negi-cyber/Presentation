"use client";

import { useMemo, useRef, type MutableRefObject, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getFloorTexture, getLimestoneTexture } from "./procedural-textures";

export const COLORS = {
  ivory: "#F5F1E8",
  brass: "#C5A059",
  ink: "#171615",
  crimson: "#9B2324",
  slate: "#3A4E5C",
};

export function Column({ x, z, height = 7.2, tone = "#c9bea7" }: { x: number; z: number; height?: number; tone?: string }) {
  const stone = getLimestoneTexture();
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, height / 2 + 0.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.44, height, 20]} />
        <meshStandardMaterial map={stone} color={tone} roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <boxGeometry args={[1.05, 0.36, 1.05]} />
        <meshStandardMaterial map={stone} color={tone} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.18, 20]} />
        <meshStandardMaterial color={COLORS.brass} metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, height + 0.32, 0]}>
        <boxGeometry args={[1.05, 0.3, 1.05]} />
        <meshStandardMaterial map={stone} color={tone} roughness={0.8} />
      </mesh>
    </group>
  );
}

export function Archway({ z = -11.8, brick = false, tone = "#b9aa8f" }: { z?: number; brick?: boolean; tone?: string }) {
  const blocks = useMemo(() => Array.from({ length: 19 }, (_, i) => (i / 18) * Math.PI), []);
  const stone = getLimestoneTexture();
  if (brick) {
    return (
      <group position={[0, 0, z]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 3.45, 0, 0]}>
            {Array.from({ length: 9 }, (_, row) => (
              <mesh key={row} position={[(row % 2) * 0.08 * side, 0.23 + row * 0.43, 0]} castShadow>
                <boxGeometry args={[0.82, 0.39, 1.0]} />
                <meshStandardMaterial color={row % 3 === 0 ? "#74483a" : "#8c5845"} roughness={0.92} />
              </mesh>
            ))}
          </group>
        ))}
        {blocks.map((angle, i) => (
          <mesh
            key={i}
            position={[Math.cos(angle) * 3.45, 3.85 + Math.sin(angle) * 3.45, 0]}
            rotation={[0, 0, angle - Math.PI / 2]}
            castShadow
          >
            <boxGeometry args={[0.62, 0.78, 1.0]} />
            <meshStandardMaterial color={i % 3 === 0 ? "#74483a" : "#956048"} roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 3.8 + 3.48, 0.52]}>
          <boxGeometry args={[0.52, 0.86, 0.12]} />
          <meshStandardMaterial color={COLORS.brass} metalness={0.5} roughness={0.45} />
        </mesh>
      </group>
    );
  }
  return (
    <group position={[0, 0, z]}>
      {[-3.5, 3.5].map((x) => (
        <mesh key={x} position={[x, 2.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 4.1, 0.85]} />
          <meshStandardMaterial map={stone} color={tone} roughness={0.86} />
        </mesh>
      ))}
      <mesh position={[0, 4.08, 0]} castShadow>
        <torusGeometry args={[3.5, 0.38, 10, 48, Math.PI]} />
        <meshStandardMaterial map={stone} color={tone} roughness={0.84} />
      </mesh>
      <mesh position={[0, 4.08, 0.4]}>
        <torusGeometry args={[3.48, 0.045, 6, 48, Math.PI]} />
        <meshStandardMaterial color={COLORS.brass} metalness={0.72} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function ChamberShell({
  children,
  tone = "#bdb29c",
  wall = "#5f5a4f",
  brickArch = false,
  openBack = true,
}: {
  children?: ReactNode;
  tone?: string;
  wall?: string;
  brickArch?: boolean;
  openBack?: boolean;
}) {
  const stone = getLimestoneTexture();
  const floor = getFloorTexture();
  return (
    <group>
      <mesh position={[0, -0.12, -1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[19, 25]} />
        <meshStandardMaterial map={floor} color="#aaa08d" roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[0, -0.08, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.5, 25]} />
        <meshStandardMaterial color="#292722" roughness={0.72} />
      </mesh>
      {[-1.32, 1.32].map((x) => (
        <mesh key={x} position={[x, -0.065, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.035, 25]} />
          <meshStandardMaterial color={COLORS.brass} metalness={0.75} roughness={0.28} />
        </mesh>
      ))}
      {[-9.4, 9.4].map((x) => (
        <mesh key={x} position={[x, 4.1, -1.5]} receiveShadow>
          <boxGeometry args={[0.42, 8.2, 25]} />
          <meshStandardMaterial map={stone} color={wall} roughness={0.9} />
        </mesh>
      ))}
      {openBack && [-6.7, 6.7].map((x) => (
        <mesh key={x} position={[x, 4.1, -12.8]} receiveShadow>
          <boxGeometry args={[5.5, 8.2, 0.5]} />
          <meshStandardMaterial map={stone} color={wall} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 8.1, -1.5]} receiveShadow>
        <boxGeometry args={[19, 0.3, 25]} />
        <meshStandardMaterial color="#2b2924" roughness={0.9} />
      </mesh>
      {[4.8, -3.2, -10.5].map((z) => (
        <group key={z}>
          <Column x={-7.9} z={z} tone={tone} />
          <Column x={7.9} z={z} tone={tone} />
          <mesh position={[0, 7.65, z]}>
            <boxGeometry args={[16.8, 0.38, 0.6]} />
            <meshStandardMaterial map={stone} color={tone} roughness={0.82} />
          </mesh>
        </group>
      ))}
      {openBack && <Archway z={-12.45} brick={brickArch} tone={tone} />}
      {children}
    </group>
  );
}

export function Plaque({
  texture,
  position,
  size = [3.2, 1.6],
  rotation = [0, 0, 0],
  glow = false,
}: {
  texture: THREE.Texture;
  position: [number, number, number];
  size?: [number, number];
  rotation?: [number, number, number];
  glow?: boolean;
}) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.055]} castShadow>
        <boxGeometry args={[size[0] + 0.12, size[1] + 0.12, 0.1]} />
        <meshStandardMaterial color={COLORS.brass} metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh>
        <planeGeometry args={size} />
        {glow ? (
          <meshBasicMaterial map={texture} toneMapped={false} />
        ) : (
          <meshStandardMaterial map={texture} roughness={0.72} />
        )}
      </mesh>
    </group>
  );
}

export function ChamberVisibility({
  index,
  spacing,
  progressRef,
  children,
}: {
  index: number;
  spacing: number;
  progressRef: MutableRefObject<number>;
  children: ReactNode;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    group.current.visible = Math.abs(progressRef.current - index) < 1.45;
  });
  return <group ref={group} visible={index <= 1} userData={{ chamberIndex: index }} position={[0, 0, -index * spacing]}>{children}</group>;
}
