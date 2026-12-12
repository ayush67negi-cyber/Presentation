"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChamberShell, COLORS, Plaque } from "../architecture";
import { getTextPlaqueTexture, getTimelineTexture } from "../procedural-textures";

export function PrologueChamber() {
  const ribbon = useRef<THREE.Group>(null);
  const timeline = getTimelineTexture();
  const questionPlaque = getTextPlaqueTexture("question", "Forschungsfrage", "FILM · WIRTSCHAFT · ERINNERUNG");
  const futurePlaque = getTextPlaqueTexture("future", "1987+", "DIE SCHATTENZONE JENSEITS DES FILMS");

  useFrame(({ clock }) => {
    if (ribbon.current) ribbon.current.position.y = 5.15 + Math.sin(clock.elapsedTime * 0.55) * 0.06;
  });

  return (
    <group>
      <ChamberShell tone="#d1c7b2" wall="#716e63">
        {[-5.8, 5.8].map((x) => (
          <group key={x} position={[x, 3.3, -3.2]}>
            <mesh>
              <boxGeometry args={[2.25, 6.1, 0.08]} />
              <meshPhysicalMaterial color="#adc0c2" transparent opacity={0.17} roughness={0.08} metalness={0.22} />
            </mesh>
            {[-1.1, 0, 1.1].map((mx) => (
              <mesh key={mx} position={[mx, 0, 0.06]}><boxGeometry args={[0.04, 6.2, 0.07]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} roughness={0.25} /></mesh>
            ))}
            {[-3, 0, 3].map((my) => (
              <mesh key={my} position={[0, my, 0.06]}><boxGeometry args={[2.3, 0.04, 0.07]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} roughness={0.25} /></mesh>
            ))}
          </group>
        ))}
      </ChamberShell>
      <group ref={ribbon} position={[0, 5.15, -3.5]}>
        <Plaque texture={timeline} position={[0, 0, 0]} size={[11.8, 1.48]} glow />
        {[-5.4, 5.4].map((x) => (
          <mesh key={x} position={[x, 1.4, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 2.2, 6]} />
            <meshStandardMaterial color={COLORS.brass} metalness={0.8} />
          </mesh>
        ))}
        <pointLight position={[0, -0.3, 1.0]} color="#ffd18b" intensity={18} distance={9} decay={2} />
      </group>
      <Plaque texture={questionPlaque} position={[-4.9, 2.0, -6.8]} size={[3.3, 1.65]} rotation={[0, 0.22, 0]} />
      <Plaque texture={futurePlaque} position={[4.9, 2.1, -8.6]} size={[3.3, 1.65]} rotation={[0, -0.22, 0]} />
      {[-16.5, -21.5].map((z, i) => (
        <group key={z} position={[0, 0, z]} scale={1 - i * 0.08}>
          <mesh position={[0, 4.0, 0]}>
            <torusGeometry args={[3.3, 0.12, 8, 40, Math.PI]} />
            <meshStandardMaterial color="#64747a" emissive="#3a4e5c" emissiveIntensity={0.3} />
          </mesh>
          {[-3.3, 3.3].map((x) => <mesh key={x} position={[x, 2, 0]}><boxGeometry args={[0.24, 4, 0.25]} /><meshStandardMaterial color="#4c5b61" /></mesh>)}
        </group>
      ))}
      <pointLight position={[-5, 4, 1]} color="#ffe0a8" intensity={22} distance={15} decay={2} />
      <pointLight position={[4, 3, -12]} color="#6f94aa" intensity={20} distance={18} decay={2} />
    </group>
  );
}
