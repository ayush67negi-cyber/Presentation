"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Archway, ChamberShell, COLORS, Plaque } from "../architecture";
import {
  getGlobeTexture,
  getMagazineLocaleTexture,
  getTextPlaqueTexture,
} from "../procedural-textures";

function ConnectionArc({ points, color = "#C5A059" }: { points: [number, number, number][]; color?: string }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
    return new THREE.TubeGeometry(curve, 48, 0.018, 6, false);
  }, [points]);
  return (
    <mesh geometry={geometry}>
      <meshBasicMaterial color={color} transparent opacity={0.72} toneMapped={false} />
    </mesh>
  );
}

export function SoftPowerChamber() {
  const globeRef = useRef<THREE.Mesh>(null);
  const globe = getGlobeTexture();
  const locales = {
    de: getMagazineLocaleTexture("de"),
    fr: getMagazineLocaleTexture("fr"),
    pl: getMagazineLocaleTexture("pl"),
    ru: getMagazineLocaleTexture("ru"),
  };
  const threshold = getTextPlaqueTexture("threshold-1954", "OFFENBURG · 1954", "HIER ENDET DER FILM");
  const ussr = getTextPlaqueTexture("ussr-1987", "MÄRZ 1987", "ERSTE WESTLICHE MODEZEITSCHRIFT IN DER UdSSR*");
  const arcs = useMemo<[number, number, number][][]>(() => [
    [[1.8, 3.0, -3.0], [-0.5, 5.8, -4.8], [-4.9, 3.3, -5.5]],
    [[1.8, 3.0, -3.0], [4.2, 6.2, -4.4], [5.4, 3.3, -4.0]],
    [[1.8, 3.0, -3.0], [0.2, 6.8, -8.0], [-1.5, 4.1, -10.2]],
    [[1.8, 3.0, -3.0], [4.8, 5.5, -7.0], [4.8, 3.1, -8.2]],
  ], []);

  useFrame((_, delta) => {
    if (globeRef.current) globeRef.current.rotation.y += delta * 0.12;
  });

  return (
    <group>
      <ChamberShell tone="#c6b99f" wall="#596064" />
      <Archway z={2.2} brick />
      <Plaque texture={threshold} position={[0, 6.7, 2.75]} size={[4.1, 0.95]} glow />
      <group position={[1.8, 0, -3.0]}>
        <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[1.2, 1.45, 0.4, 32]} /><meshStandardMaterial color="#2a2a26" metalness={0.4} roughness={0.5} /></mesh>
        <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.08, 0.14, 1.4, 14]} /><meshStandardMaterial color={COLORS.brass} metalness={0.8} /></mesh>
        <mesh ref={globeRef} position={[0, 2.85, 0]} castShadow>
          <sphereGeometry args={[1.75, 48, 32]} />
          <meshStandardMaterial map={globe} metalness={0.22} roughness={0.52} emissive="#243e48" emissiveIntensity={0.18} />
        </mesh>
        <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI / 2, 0.25]}><torusGeometry args={[1.93, 0.035, 8, 64]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} roughness={0.25} /></mesh>
        <mesh position={[0, 2.85, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.93, 0.025, 8, 64]} /><meshStandardMaterial color={COLORS.brass} metalness={0.85} /></mesh>
        <pointLight position={[0, 4.7, 2]} color="#ffda98" intensity={24} distance={11} decay={2} />
      </group>
      {arcs.map((points, i) => <ConnectionArc key={i} points={points} color={i === 2 ? "#d9786d" : "#C5A059"} />)}
      <group position={[-4.9, 2.35, -5.5]} rotation={[0, 0.3, 0]}>
        <Plaque texture={locales.fr} position={[0, 0, 0]} size={[2.1, 2.87]} />
      </group>
      <group position={[5.4, 2.35, -4.0]} rotation={[0, -0.35, 0]}>
        <Plaque texture={locales.de} position={[0, 0, 0]} size={[2.1, 2.87]} />
      </group>
      <group position={[4.8, 2.35, -8.2]} rotation={[0, -0.24, 0]}>
        <Plaque texture={locales.pl} position={[0, 0, 0]} size={[2.1, 2.87]} />
      </group>
      <group position={[-1.6, 3.0, -10.5]}>
        {[-1.7, 1.7].map((x) => <mesh key={x} position={[x, 0, 0]}><boxGeometry args={[0.14, 5.4, 0.35]} /><meshStandardMaterial color={COLORS.brass} emissive="#c5a059" emissiveIntensity={0.4} metalness={0.6} /></mesh>)}
        <mesh position={[0, 2.65, 0]}><boxGeometry args={[3.55, 0.14, 0.35]} /><meshStandardMaterial color={COLORS.brass} emissive="#c5a059" emissiveIntensity={0.4} /></mesh>
        <Plaque texture={locales.ru} position={[0, 0, 0.05]} size={[2.85, 3.9]} glow />
        <Plaque texture={ussr} position={[0, -3.05, 0.1]} size={[4.7, 0.9]} />
        <pointLight position={[0, 1.5, 2]} color="#d95348" intensity={14} distance={8} decay={2} />
      </group>
      <mesh position={[-1.6, 0.04, -5.5]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1.8, 1.86, 64]} /><meshBasicMaterial color={COLORS.brass} transparent opacity={0.6} /></mesh>
      <pointLight position={[-4, 5, -1]} color="#f5cf91" intensity={16} distance={12} decay={2} />
    </group>
  );
}
