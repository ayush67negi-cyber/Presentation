"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChamberShell, COLORS, Plaque } from "../architecture";
import {
  getFavoritCoverTexture,
  getPatternTexture,
  getTextPlaqueTexture,
  getWoodTexture,
} from "../procedural-textures";

function DressForm({ position, color, seated = false }: { position: [number, number, number]; color: string; seated?: boolean }) {
  return (
    <group position={position} scale={seated ? [1, 0.8, 1] : 1}>
      <mesh position={[0, 2.55, 0]}><sphereGeometry args={[0.21, 18, 14]} /><meshStandardMaterial color="#c6a68c" roughness={0.8} /></mesh>
      <mesh position={[0, 2.35, 0]}><sphereGeometry args={[0.225, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#211c19" roughness={0.9} /></mesh>
      <mesh position={[0, 1.7, 0]} castShadow><cylinderGeometry args={[0.24, 0.36, 0.95, 18]} /><meshStandardMaterial color={color} roughness={0.65} /></mesh>
      <mesh position={[0, 0.88, 0]} castShadow><coneGeometry args={[0.72, 1.25, 24]} /><meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.05, 0.05, 0.35, 8]} /><meshStandardMaterial color={COLORS.brass} metalness={0.7} /></mesh>
      <mesh position={[0, -0.05, 0]}><cylinderGeometry args={[0.35, 0.4, 0.08, 18]} /><meshStandardMaterial color="#2a211b" /></mesh>
    </group>
  );
}

function PrintingPress() {
  const rollers = useRef<THREE.Group[]>([]);
  const sheets = useRef<THREE.Group[]>([]);
  const pattern = getPatternTexture();
  const cover = getFavoritCoverTexture();
  const count = 5;
  const sheetOffsets = useMemo(() => Array.from({ length: count }, (_, i) => i * 1.15), []);

  useFrame((_, delta) => {
    rollers.current.forEach((roller, i) => { if (roller) roller.rotation.x += delta * (i % 2 ? -1.8 : 1.8); });
    sheets.current.forEach((sheet) => {
      if (!sheet) return;
      sheet.position.z += delta * 0.8;
      if (sheet.position.z > 4.2) sheet.position.z = -1.4;
      sheet.position.y = 1.22 + Math.sin(sheet.position.z * 1.4) * 0.035;
    });
  });

  return (
    <group position={[3.6, 0, -2.0]} rotation={[0, -0.28, 0]}>
      <mesh position={[0, 0.28, 0]} castShadow><boxGeometry args={[4.3, 0.56, 3.4]} /><meshStandardMaterial color="#242a29" metalness={0.6} roughness={0.42} /></mesh>
      {[-1.85, 1.85].map((x) => (
        <mesh key={x} position={[x, 1.8, 0]} castShadow><boxGeometry args={[0.25, 3.1, 2.9]} /><meshStandardMaterial color="#3e504f" metalness={0.65} roughness={0.38} /></mesh>
      ))}
      {[[1.65, -0.45], [2.55, -0.35], [2.15, 0.65]].map(([y, z], i) => (
        <group key={i} ref={(node) => { if (node) rollers.current[i] = node; }} position={[0, y, z]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[i === 1 ? 0.52 : 0.42, i === 1 ? 0.52 : 0.42, 3.65, 28]} />
            <meshStandardMaterial color={i === 1 ? "#9b2324" : "#b18c4e"} metalness={0.78} roughness={0.28} />
          </mesh>
          {[-1.88, 1.88].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.48, 0.09, 8, 20]} /><meshStandardMaterial color="#c5a059" metalness={0.8} roughness={0.3} /></mesh>
              {[0, Math.PI / 2].map((r) => <mesh key={r} rotation={[r, 0, 0]}><boxGeometry args={[0.08, 0.8, 0.08]} /><meshStandardMaterial color="#c5a059" metalness={0.8} /></mesh>)}
            </group>
          ))}
        </group>
      ))}
      <mesh position={[0, 1.1, 1.6]} rotation={[-0.08, 0, 0]}><boxGeometry args={[3.4, 0.12, 3.6]} /><meshStandardMaterial color="#1b201f" metalness={0.5} roughness={0.4} /></mesh>
      {sheetOffsets.map((offset, i) => (
        <group key={i} ref={(node) => { if (node) sheets.current[i] = node; }} position={[0, 1.22, -1.3 + offset]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.65, 1.05]} />
            <meshStandardMaterial map={i % 2 ? pattern : cover} side={THREE.DoubleSide} roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 3.55, -0.2]}><boxGeometry args={[4.1, 0.22, 2.4]} /><meshStandardMaterial color="#303b39" metalness={0.6} /></mesh>
      <mesh position={[0, 3.3, 1.0]} rotation={[-0.55, 0, 0]}><boxGeometry args={[1.4, 0.55, 0.12]} /><meshStandardMaterial color="#1a201f" emissive="#5c775f" emissiveIntensity={0.25} /></mesh>
      <pointLight position={[0, 3.8, 2.2]} color="#ffd08a" intensity={25} distance={11} decay={2} />
    </group>
  );
}

export function ParisPressChamber() {
  const wood = getWoodTexture();
  const parisPlaque = getTextPlaqueTexture("paris-time", "PARIS", "TEIL 1 · 01:09:08–01:09:42");
  const zeroPlaque = getTextPlaqueTexture("zero-hour", "VOR 1949", "MASCHINEN · PERSONAL · ERFAHRUNG");
  const pattern = getPatternTexture();

  return (
    <group>
      <ChamberShell tone="#a99b82" wall="#4a4338" />
      <group position={[-4.25, 0, -3.0]}>
        <mesh position={[0, 3.3, -2.2]} receiveShadow><boxGeometry args={[6.4, 6.6, 0.28]} /><meshStandardMaterial map={wood} color="#6b4432" roughness={0.68} /></mesh>
        {[-3.1, 3.1].map((x) => <mesh key={x} position={[x, 3.3, -0.8]}><boxGeometry args={[0.22, 6.6, 3.0]} /><meshStandardMaterial map={wood} color="#5b392a" /></mesh>)}
        <mesh position={[0, 0.08, -0.7]}><boxGeometry args={[6.3, 0.15, 3.2]} /><meshStandardMaterial map={wood} color="#3b241c" /></mesh>
        <DressForm position={[-1.25, 0.15, -0.5]} color="#8e2025" />
        <DressForm position={[1.2, 0.4, -1.25]} color="#171719" seated />
        <mesh position={[1.2, 0.5, -1.25]}><boxGeometry args={[1.25, 0.16, 1.1]} /><meshStandardMaterial map={wood} /></mesh>
        <group position={[0, 5.15, -0.5]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.8, 0.055, 8, 28]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return <mesh key={i} position={[Math.cos(a) * .8, 0.18, Math.sin(a) * .8]}><sphereGeometry args={[0.09, 10, 8]} /><meshBasicMaterial color="#ffd38c" /></mesh>;
          })}
          <pointLight color="#ffbd73" intensity={16} distance={7} decay={2} />
        </group>
        <group position={[0, 2.85, 1.05]}>
          <mesh><planeGeometry args={[5.4, 5.3]} /><meshPhysicalMaterial color="#65727a" transparent opacity={0.12} roughness={0.15} /></mesh>
          {[-2.7, -1.35, 0, 1.35, 2.7].map((x) => <mesh key={x} position={[x, 0, 0.06]}><boxGeometry args={[0.1, 5.5, 0.14]} /><meshStandardMaterial color="#241d17" /></mesh>)}
          {[-2.65, -1.3, 0, 1.3, 2.65].map((y) => <mesh key={y} position={[0, y, 0.06]}><boxGeometry args={[5.5, 0.1, 0.14]} /><meshStandardMaterial color="#241d17" /></mesh>)}
        </group>
        <Plaque texture={parisPlaque} position={[0, 6.25, 1.12]} size={[3.8, 0.85]} />
      </group>
      <PrintingPress />
      <Plaque texture={zeroPlaque} position={[4.4, 5.1, -8.8]} size={[3.6, 1.8]} rotation={[0, -0.12, 0]} />
      {[-0.5, 0.9].map((x, i) => (
        <mesh key={x} position={[x, 4.5 + i * .5, -5.8 - i]} rotation={[0.1, i ? -.35 : .3, i ? .08 : -.06]}>
          <planeGeometry args={[2.3, 1.7]} />
          <meshPhysicalMaterial map={pattern} transparent opacity={0.5} roughness={0.75} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <pointLight position={[-4, 3.8, 1.5]} color="#8e342b" intensity={8} distance={8} decay={2} />
    </group>
  );
}
