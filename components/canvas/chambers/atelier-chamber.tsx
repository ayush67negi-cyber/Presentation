"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChamberShell, COLORS, Plaque } from "../architecture";
import {
  getFavoritCoverTexture,
  getPatternTexture,
  getQuoteTexture,
  getTextPlaqueTexture,
  getWoodTexture,
} from "../procedural-textures";

function AtelierMannequin({ position, color, rotation = 0 }: { position: [number, number, number]; color: string; rotation?: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 2.3, 0]}><sphereGeometry args={[0.17, 16, 12]} /><meshStandardMaterial color="#d6c6ab" roughness={0.8} /></mesh>
      <mesh position={[0, 1.65, 0]} castShadow><cylinderGeometry args={[0.24, 0.34, 0.95, 18]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
      <mesh position={[0, 0.85, 0]} castShadow><coneGeometry args={[0.68, 1.25, 24, 1, true]} /><meshStandardMaterial color={color} roughness={0.78} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.035, 0.035, 0.5, 8]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} /></mesh>
      <mesh position={[0, -0.08, 0]}><cylinderGeometry args={[0.34, 0.4, 0.08, 18]} /><meshStandardMaterial color="#292520" /></mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[Math.cos(i * Math.PI / 4) * .29, 1.65, Math.sin(i * Math.PI / 4) * .29]}><sphereGeometry args={[0.018, 6, 6]} /><meshBasicMaterial color="#f5f1e8" /></mesh>
      ))}
    </group>
  );
}

function WoodenToy() {
  return (
    <group position={[0.35, 0.85, 0.1]} rotation={[0, -0.45, 0]} scale={0.7}>
      <mesh position={[0, 0.32, 0]}><boxGeometry args={[0.85, 0.36, 0.3]} /><meshStandardMaterial color="#b17b43" roughness={0.8} /></mesh>
      <mesh position={[0.47, 0.58, 0]}><sphereGeometry args={[0.24, 12, 10]} /><meshStandardMaterial color="#c28b4d" roughness={0.8} /></mesh>
      <mesh position={[0.64, 0.82, 0]} rotation={[0, 0, -0.3]}><coneGeometry args={[0.09, 0.28, 8]} /><meshStandardMaterial color="#8e5a30" /></mesh>
      {[-0.28, 0.28].map((x) => [-0.2, 0.2].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.08, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.08, 12]} /><meshStandardMaterial color="#5a3b26" /></mesh>))}
      <mesh position={[0.48, 0.62, 0.22]}><sphereGeometry args={[0.025, 6, 6]} /><meshBasicMaterial color="#171615" /></mesh>
    </group>
  );
}

export function AtelierChamber() {
  const cover = getFavoritCoverTexture();
  const pattern = getPatternTexture();
  const quote = getQuoteTexture();
  const wood = getWoodTexture();
  const workshop = getTextPlaqueTexture("workshop", "HEILIGABEND", "TEIL 2 · 00:15:40 · „FROHE WEIHNACHTEN!“");
  const chain = getTextPlaqueTexture("value-chain", "HEFT → STOFF → STADT", "ANZEIGEN · GARN · KNÖPFE · NÄHMASCHINEN");
  const lampLight = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (lampLight.current) lampLight.current.intensity = 7 + Math.sin(clock.elapsedTime * 1.8) * 0.25;
  });

  return (
    <group>
      <ChamberShell tone="#c1b49b" wall="#414d52" />
      <mesh position={[-4.65, 3.5, -6.3]} receiveShadow><boxGeometry args={[8.3, 7.0, 0.25]} /><meshStandardMaterial color="#7b6f5b" roughness={0.9} /></mesh>
      <mesh position={[4.65, 3.5, -6.3]} receiveShadow><boxGeometry args={[8.3, 7.0, 0.25]} /><meshStandardMaterial color="#22333f" roughness={0.94} /></mesh>
      <Plaque texture={cover} position={[-5.5, 3.35, -5.95]} size={[2.65, 3.63]} />
      <Plaque texture={workshop} position={[-2.35, 5.7, -5.95]} size={[3.5, 1.05]} glow />
      <Plaque texture={chain} position={[-2.3, 1.0, -5.92]} size={[3.5, 1.2]} />
      <AtelierMannequin position={[-3.0, 0.15, -2.6]} color="#9b2324" rotation={0.25} />
      <AtelierMannequin position={[-5.7, 0.15, -1.0]} color="#d5c4a3" rotation={-0.35} />
      <AtelierMannequin position={[-1.75, 0.15, -4.0]} color="#3a4e5c" rotation={0.4} />
      <group position={[-3.6, 0, 0.4]}>
        <mesh position={[0, 1.05, 0]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[3.0, 0.12, 1.65]} /><meshStandardMaterial map={wood} color="#846046" /></mesh>
        {[-1.25, 1.25].map((x) => <mesh key={x} position={[x, 0.5, 0]}><boxGeometry args={[0.1, 1.0, 1.2]} /><meshStandardMaterial color="#2d2b26" metalness={0.6} /></mesh>)}
        <mesh position={[0, 1.16, 0]} rotation={[-Math.PI / 2 + .12, 0, .06]}><planeGeometry args={[2.4, 1.3]} /><meshStandardMaterial map={pattern} side={THREE.DoubleSide} /></mesh>
      </group>
      {[-4.6, -1.9].map((x) => (
        <group key={x} position={[x, 6.6, -1.8]}>
          <mesh rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.65, 0.55, 20, 1, true]} /><meshStandardMaterial color="#d8d4c8" emissive="#fff0cf" emissiveIntensity={0.8} side={THREE.DoubleSide} /></mesh>
          <pointLight position={[0, -0.5, 0]} color="#fff0d1" intensity={30} distance={10} decay={2} />
        </group>
      ))}
      <Plaque texture={quote} position={[4.5, 4.9, -5.95]} size={[4.6, 2.3]} glow />
      <group position={[5.4, 0, -2.3]}>
        <mesh position={[0, 0.42, 0]} castShadow><boxGeometry args={[3.3, 0.55, 4.3]} /><meshStandardMaterial map={wood} color="#4b392e" /></mesh>
        <mesh position={[0, 0.76, 0]}><boxGeometry args={[3.15, 0.22, 4.1]} /><meshStandardMaterial color="#566c7d" roughness={0.95} /></mesh>
        <mesh position={[0, 0.9, -1.45]} rotation={[0.06, 0, 0]}><boxGeometry args={[2.4, 0.25, 0.9]} /><meshStandardMaterial color="#b8c2c5" roughness={1} /></mesh>
        <mesh position={[0, 1.25, -2.08]}><boxGeometry args={[3.4, 1.9, 0.16]} /><meshStandardMaterial map={wood} color="#4b392e" /></mesh>
        <WoodenToy />
      </group>
      <group position={[2.1, 0, -3.2]}>
        <mesh position={[0, 1.1, 0]} castShadow><boxGeometry args={[1.8, 0.15, 1.35]} /><meshStandardMaterial map={wood} color="#48362b" /></mesh>
        {[-0.7, 0.7].map((x) => [-0.48, 0.48].map((z) => <mesh key={`${x}-${z}`} position={[x, .52, z]}><boxGeometry args={[0.09, 1.05, 0.09]} /><meshStandardMaterial map={wood} /></mesh>))}
        <mesh position={[0.25, 1.55, 0]}><cylinderGeometry args={[0.035, 0.05, 0.85, 10]} /><meshStandardMaterial color={COLORS.brass} metalness={0.7} /></mesh>
        <mesh position={[0.25, 2.0, 0]} rotation={[0, 0, -0.25]}><coneGeometry args={[0.34, 0.42, 18, 1, true]} /><meshStandardMaterial color="#b89a62" emissive="#ffd692" emissiveIntensity={0.45} side={THREE.DoubleSide} /></mesh>
        <pointLight ref={lampLight} position={[0.35, 1.75, 0.25]} color="#ffd28b" intensity={7} distance={5} decay={2} />
      </group>
      <pointLight position={[4.6, 4.0, 0]} color="#4e82ac" intensity={20} distance={12} decay={2} />
      <mesh position={[0, 3.5, -6.0]}><boxGeometry args={[0.045, 7.0, 0.1]} /><meshBasicMaterial color={COLORS.brass} /></mesh>
    </group>
  );
}
