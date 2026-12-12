"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Column, COLORS, Plaque } from "../architecture";
import { getLimestoneTexture, getTextPlaqueTexture } from "../procedural-textures";

export function HeroFacade({ entered, instant = false }: { entered: boolean; instant?: boolean }) {
  const leftDoor = useRef<THREE.Group>(null);
  const rightDoor = useRef<THREE.Group>(null);
  const stone = getLimestoneTexture();
  const sign = getTextPlaqueTexture("facade", "BURDA · OFFENBURG", "VERLAGSNEUBAU · REKONSTRUKTION 1949");

  useFrame((_, delta) => {
    const target = entered ? 1.32 : 0;
    if (leftDoor.current) leftDoor.current.rotation.y = instant ? -target : THREE.MathUtils.damp(leftDoor.current.rotation.y, -target, 2.4, delta);
    if (rightDoor.current) rightDoor.current.rotation.y = instant ? target : THREE.MathUtils.damp(rightDoor.current.rotation.y, target, 2.4, delta);
  });

  const door = (side: -1 | 1) => (
    <group>
      <mesh position={[side * -1.02, 2.35, 0]} castShadow>
        <boxGeometry args={[2.02, 4.7, 0.09]} />
        <meshPhysicalMaterial color="#8296a0" transparent opacity={0.2} roughness={0.08} metalness={0.3} />
      </mesh>
      {[-0.95, 0, 0.95].map((x) => (
        <mesh key={x} position={[side * -1.02 + x, 2.35, 0.07]}>
          <boxGeometry args={[0.055, 4.7, 0.08]} />
          <meshStandardMaterial color={COLORS.brass} metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
      {[0.1, 2.35, 4.65].map((y) => (
        <mesh key={y} position={[side * -1.02, y, 0.07]}>
          <boxGeometry args={[2.02, 0.055, 0.08]} />
          <meshStandardMaterial color={COLORS.brass} metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group position={[0, 0, 5.2]}>
      {[-7.3, 7.3].map((x) => (
        <mesh key={x} position={[x, 3.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.3, 7.6, 1.0]} />
          <meshStandardMaterial map={stone} color="#9d978a" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 6.65, 0]} castShadow>
        <boxGeometry args={[10.8, 2.0, 1.0]} />
        <meshStandardMaterial map={stone} color="#a7a08f" roughness={0.88} />
      </mesh>
      <Plaque texture={sign} position={[0, 6.65, 0.53]} size={[7.2, 1.25]} glow />
      <Column x={-4.7} z={0.62} height={5.5} tone="#aaa18e" />
      <Column x={4.7} z={0.62} height={5.5} tone="#aaa18e" />
      {[-7.3, 7.3].map((x) => (
        <group key={x} position={[x, 3.5, 0.55]}>
          <mesh>
            <planeGeometry args={[2.3, 3.8]} />
            <meshStandardMaterial color="#263b48" emissive="#314e60" emissiveIntensity={entered ? 0.55 : 0.22} roughness={0.25} />
          </mesh>
          {[-0.75, 0, 0.75].map((mx) => (
            <mesh key={mx} position={[mx, 0, 0.04]}><boxGeometry args={[0.055, 3.8, 0.07]} /><meshStandardMaterial color="#322c25" /></mesh>
          ))}
          {[-1.2, 0, 1.2].map((my) => (
            <mesh key={my} position={[0, my, 0.04]}><boxGeometry args={[2.3, 0.055, 0.07]} /><meshStandardMaterial color="#322c25" /></mesh>
          ))}
        </group>
      ))}
      <group ref={leftDoor} position={[-2.05, 0, 0.2]}>{door(-1)}</group>
      <group ref={rightDoor} position={[2.05, 0, 0.2]}>{door(1)}</group>
      <mesh position={[0, 0.04, 1.8]} receiveShadow>
        <boxGeometry args={[6.2, 0.08, 3.6]} />
        <meshStandardMaterial color="#8f8777" roughness={0.85} />
      </mesh>
      <pointLight position={[0, 5.3, 2.3]} color={entered ? "#ffd393" : "#8eb4ce"} intensity={entered ? 32 : 16} distance={12} decay={2} />
    </group>
  );
}
