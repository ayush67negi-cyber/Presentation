"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ChamberShell, COLORS, Plaque } from "../architecture";
import {
  getLedgerTexture,
  getLegalTabletTexture,
  getLimestoneTexture,
  getTextPlaqueTexture,
  getWoodTexture,
} from "../procedural-textures";

function BrassScales() {
  const beam = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (beam.current) beam.current.rotation.z = Math.sin(clock.elapsedTime * 0.7) * 0.035 - 0.04;
  });
  return (
    <group position={[-1.55, 1.42, -0.15]}>
      <mesh position={[0, 0.08, 0]}><cylinderGeometry args={[0.55, 0.68, 0.16, 24]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} roughness={0.25} /></mesh>
      <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.055, 0.09, 2.1, 14]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} roughness={0.24} /></mesh>
      <mesh position={[0, 2.15, 0]}><sphereGeometry args={[0.13, 14, 10]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} /></mesh>
      <group ref={beam} position={[0, 1.95, 0]}>
        <mesh><boxGeometry args={[2.7, 0.075, 0.09]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} roughness={0.25} /></mesh>
        {[-1.22, 1.22].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            {[-0.32, 0.32].map((z) => (
              <mesh key={z} position={[0, -0.45, z / 2]} rotation={[z > 0 ? -0.35 : 0.35, 0, 0]}>
                <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} />
              </mesh>
            ))}
            <mesh position={[0, -0.88, 0]} scale={[1, 0.22, 1]}><sphereGeometry args={[0.48, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} roughness={0.3} side={THREE.DoubleSide} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function LegalChamber() {
  const gg = getLegalTabletTexture("gg");
  const bgb = getLegalTabletTexture("bgb");
  const stone = getLimestoneTexture();
  const wood = getWoodTexture();
  const ledger = getLedgerTexture();
  const bank = getTextPlaqueTexture("bank-account", "BANKKONTO", "TEIL 1 · 01:18:48");
  const dates = getTextPlaqueTexture("legal-dates", "1953 → 1958 → 1977", "DIE VERSCHOBENE GLEICHBERECHTIGUNG");

  return (
    <group>
      <ChamberShell tone="#b8ad99" wall="#515b5d" />
      {[{ x: -4.8, map: gg, rot: 0.16 }, { x: 4.8, map: bgb, rot: -0.16 }].map(({ x, map, rot }) => (
        <group key={x} position={[x, 3.05, -6.4]} rotation={[0, rot, 0]}>
          <mesh castShadow><boxGeometry args={[3.35, 4.65, 0.32]} /><meshStandardMaterial map={stone} color="#a9a18f" roughness={0.95} /></mesh>
          <mesh position={[0, 0, 0.17]}><planeGeometry args={[3.15, 4.35]} /><meshStandardMaterial map={map} roughness={0.9} /></mesh>
          <mesh position={[0, -2.48, 0]}><boxGeometry args={[3.8, 0.3, 1.1]} /><meshStandardMaterial map={stone} color="#8d8678" /></mesh>
        </group>
      ))}
      <group position={[0.3, 0, -2.3]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow><boxGeometry args={[5.6, 0.25, 2.8]} /><meshStandardMaterial map={wood} color="#6a3622" roughness={0.42} /></mesh>
        {[-2.35, 2.35].map((x) => [-1.0, 1.0].map((z) => <mesh key={`${x}-${z}`} position={[x, 0.58, z]} castShadow><boxGeometry args={[0.28, 1.18, 0.28]} /><meshStandardMaterial map={wood} color="#4c281c" /></mesh>))}
        <mesh position={[0.85, 1.39, 0.15]} rotation={[-Math.PI / 2, 0, -0.08]}>
          <planeGeometry args={[2.55, 1.9]} /><meshStandardMaterial map={ledger} roughness={0.82} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.85, 1.35, 0.15]} rotation={[0, -0.08, 0]}><boxGeometry args={[2.65, 0.07, 2.0]} /><meshStandardMaterial color="#5c1c1b" roughness={0.75} /></mesh>
        <BrassScales />
        <group position={[2.15, 1.4, -0.65]}>
          <mesh position={[0, 0.45, 0]}><cylinderGeometry args={[0.035, 0.06, 0.9, 10]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} /></mesh>
          <mesh position={[0, 0.92, 0]}><sphereGeometry args={[0.34, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#254b3d" emissive="#315f4a" emissiveIntensity={0.35} roughness={0.3} /></mesh>
          <pointLight position={[0, 0.7, 0.2]} color="#ffcf85" intensity={5} distance={4} />
        </group>
      </group>
      <Plaque texture={bank} position={[-4.8, 1.0, -1.8]} size={[2.8, 1.0]} rotation={[0, 0.28, 0]} />
      <Plaque texture={dates} position={[3.8, 5.6, -9.4]} size={[4.4, 1.4]} glow />
      <group position={[5.4, 0, -0.2]}>
        {["KAPITAL", "RÄUME", "PRESSE"].map((label, i) => (
          <group key={label} position={[0, i * 0.34, -i * 0.7]}>
            <mesh position={[0, 0.17, 0]}><boxGeometry args={[2.3 - i * .2, 0.34, 0.8]} /><meshStandardMaterial color="#9d814c" metalness={0.55} roughness={0.45} /></mesh>
          </group>
        ))}
      </group>
      <pointLight position={[-4.8, 5.7, -3.8]} color="#f5d79f" intensity={18} distance={10} decay={2} />
      <pointLight position={[4.8, 5.7, -3.8]} color="#a8c0cf" intensity={14} distance={10} decay={2} />
      <pointLight position={[0, 5, 2]} color="#ffd596" intensity={18} distance={13} decay={2} />
    </group>
  );
}
