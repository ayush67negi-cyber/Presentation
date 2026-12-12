"use client";

import * as THREE from "three";
import { Archway, COLORS, Plaque } from "../architecture";
import { FINDINGS } from "@/lib/narrative";
import { getFloorTexture, getLimestoneTexture, getTextPlaqueTexture, getWoodTexture } from "../procedural-textures";

export function RotundaChamber() {
  const stone = getLimestoneTexture();
  const wood = getWoodTexture();
  const floor = getFloorTexture();
  const thesis = getTextPlaqueTexture("closing", "Was erinnert wird. Was fehlt.", "ERINNERUNGSKULTUR IST AUCH AUSWAHL");
  const biblio = getTextPlaqueTexture("bibliography-3d", "Literaturverzeichnis", "32 QUELLEN · APA 7. AUFLAGE");

  const pillarPositions: [number, number, number][] = [
    [-5.4, 0, -2.8], [-2.25, 0, -6.1], [2.25, 0, -6.1], [5.4, 0, -2.8],
  ];

  return (
    <group>
      <mesh position={[0, -0.2, 0]} receiveShadow><cylinderGeometry args={[10, 10, 0.4, 64]} /><meshStandardMaterial map={floor} color="#c5b89b" roughness={0.75} /></mesh>
      {[2.2, 5.4, 8.8].map((radius) => <mesh key={radius} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[radius, radius + .035, 96]} /><meshStandardMaterial color={COLORS.brass} metalness={0.75} /></mesh>)}
      <mesh position={[0, 4, 0]} receiveShadow>
        <cylinderGeometry args={[10, 10, 8, 64, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial map={stone} color="#b8ad96" roughness={0.88} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[10, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#8d8676" roughness={0.9} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, 9.65, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.65, 0.18, 12, 64]} /><meshStandardMaterial color={COLORS.brass} emissive="#e7bd75" emissiveIntensity={0.5} metalness={0.5} /></mesh>
      <mesh position={[0, 5.0, 0]}><coneGeometry args={[4.5, 9.4, 48, 1, true]} /><meshBasicMaterial color="#ffe0a0" transparent opacity={0.035} side={THREE.DoubleSide} depthWrite={false} /></mesh>
      <pointLight position={[0, 8.8, 0]} color="#ffdaa0" intensity={70} distance={24} decay={2} />
      <Archway z={6.5} tone="#c8bca2" />
      {Array.from({ length: 9 }, (_, i) => {
        const angle = Math.PI + (i / 8) * Math.PI;
        return (
          <group key={i} position={[Math.sin(angle) * 9.1, 0, Math.cos(angle) * 9.1]} rotation={[0, angle, 0]}>
            <mesh position={[0, 3.8, 0]}><cylinderGeometry args={[0.32, 0.44, 7.6, 16]} /><meshStandardMaterial map={stone} color="#cec2a8" roughness={0.8} /></mesh>
            <mesh position={[0, 7.55, 0]}><boxGeometry args={[1.0, 0.28, 1.0]} /><meshStandardMaterial color={COLORS.brass} metalness={0.5} /></mesh>
          </group>
        );
      })}
      {pillarPositions.map((position, i) => {
        const finding = FINDINGS[i];
        const plaque = getTextPlaqueTexture(`finding-${i}`, `${finding.numeral} · ${finding.title}`, ["NS-DRUCKINFRASTRUKTUR", "KLASSE & SICHERHEITSNETZ", "ARBEIT · ZEIT · ANERKENNUNG", "EXPORT & SOFT POWER"][i]);
        const rotationY = position[0] < -3 ? 0.38 : position[0] > 3 ? -0.38 : position[0] < 0 ? 0.12 : -0.12;
        return (
          <group key={finding.numeral} position={position} rotation={[0, rotationY, 0]}>
            <mesh position={[0, 1.65, 0]} castShadow><boxGeometry args={[1.55, 3.3, 1.1]} /><meshStandardMaterial map={stone} color="#d0c3a6" roughness={0.78} /></mesh>
            <mesh position={[0, 3.38, 0]}><boxGeometry args={[1.75, 0.16, 1.3]} /><meshStandardMaterial color={COLORS.brass} emissive="#c5a059" emissiveIntensity={0.35} metalness={0.65} /></mesh>
            <Plaque texture={plaque} position={[0, 2.05, 0.57]} size={[2.3, 1.15]} glow />
            <pointLight position={[0, 3.5, 1]} color="#ffcf83" intensity={7} distance={5} decay={2} />
          </group>
        );
      })}
      <Plaque texture={thesis} position={[0, 6.6, -8.7]} size={[7.3, 1.55]} glow />
      <group position={[0, 0, -8.6]}>
        <mesh position={[0, 1.1, 0]}><boxGeometry args={[4.4, 2.2, 0.8]} /><meshStandardMaterial map={wood} color="#3c2b20" /></mesh>
        {Array.from({ length: 14 }, (_, i) => (
          <mesh key={i} position={[-1.8 + i * .28, 1.1 + (i % 3) * .03, 0.46]} rotation={[0, 0, (i % 4 - 1.5) * .025]}>
            <boxGeometry args={[0.21, 1.5 + (i % 3) * .12, 0.32]} />
            <meshStandardMaterial color={["#9b2324", "#d3c5a8", "#3a4e5c", "#c5a059"][i % 4]} roughness={0.8} />
          </mesh>
        ))}
        <Plaque texture={biblio} position={[0, 3.0, 0.15]} size={[4.5, 1.15]} />
      </group>
    </group>
  );
}
