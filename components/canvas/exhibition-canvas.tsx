"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { Plus } from "lucide-react";
import * as THREE from "three";
import type { ChamberHotspot, ExhibitionChamber } from "@/lib/types";
import { CHAMBER_SPACING } from "@/lib/narrative";
import { ChamberVisibility } from "./architecture";
import { getFloorTexture, getParticleTexture } from "./procedural-textures";
import { HeroFacade } from "./chambers/hero-facade";
import { PrologueChamber } from "./chambers/prologue-chamber";
import { ParisPressChamber } from "./chambers/paris-press-chamber";
import { LegalChamber } from "./chambers/legal-chamber";
import { AtelierChamber } from "./chambers/atelier-chamber";
import { SoftPowerChamber } from "./chambers/soft-power-chamber";
import { RotundaChamber } from "./chambers/rotunda-chamber";

const CHAMBER_SCENES = [
  PrologueChamber,
  ParisPressChamber,
  LegalChamber,
  AtelierChamber,
  SoftPowerChamber,
  RotundaChamber,
];

type CanvasProps = {
  chambers: ExhibitionChamber[];
  hotspots: ChamberHotspot[];
  activeIndex: number;
  progressRef: MutableRefObject<number>;
  entered: boolean;
  goldenHour: boolean;
  captureMode: boolean;
  onReady: () => void;
  onHotspot: (hotspot: ChamberHotspot) => void;
  onFailure: () => void;
};

class CanvasErrorBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: Error) {
    console.error("WebGL exhibition failed; switching to editorial mode.", error);
    this.props.onFailure();
  }
  render() { return this.state.failed ? null : this.props.children; }
}

function CameraRig({
  chambers,
  progressRef,
  entered,
  goldenHour,
  captureMode,
}: Pick<CanvasProps, "chambers" | "progressRef" | "entered" | "goldenHour" | "captureMode">) {
  const { camera, size, scene, gl } = useThree();
  const actual = useRef(0);
  const look = useRef(new THREE.Vector3(0, 3.1, -2));
  const desired = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const keyLight = useRef<THREE.DirectionalLight>(null);
  const fillLight = useRef<THREE.PointLight>(null);
  const hemisphere = useRef<THREE.HemisphereLight>(null);
  const lightTarget = useMemo(() => new THREE.Object3D(), []);
  const shadowClock = useRef(0);
  const fogColors = useMemo(() => ["#84765f", "#4d463b", "#59656a", "#48545a", "#736957", "#a8946e"].map((c) => new THREE.Color(c)), []);
  const twilight = useMemo(() => new THREE.Color("#293d4b"), []);
  const warmSky = useMemo(() => new THREE.Color("#ead7b2"), []);
  const coolSky = useMemo(() => new THREE.Color("#6f8ea3"), []);
  const background = useMemo(() => new THREE.Color(), []);
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    scene.fog = new THREE.Fog("#293d4b", 12, 48);
    if (keyLight.current) keyLight.current.target = lightTarget;
  }, [scene, lightTarget]);

  useFrame((state, delta) => {
    const mobile = size.width < 760;
    const targetFloat = entered ? THREE.MathUtils.clamp(progressRef.current, 0, 5) : 0;
    actual.current = captureMode || reducedMotion
      ? targetFloat
      : THREE.MathUtils.damp(actual.current, targetFloat, 4.2, delta);
    const lower = Math.min(4, Math.floor(actual.current));
    const upper = Math.min(5, lower + 1);
    const rawT = actual.current - lower;
    const t = rawT * rawT * (3 - 2 * rawT);
    const a = chambers[lower].camera_position;
    const b = chambers[upper].camera_position;
    const lerp = (x: number, y: number) => THREE.MathUtils.lerp(x, y, t);

    if (!entered) {
      desired.set(0, 3.3, 18.5);
      desiredLook.set(0, 3.4, -1.5);
      (camera as THREE.PerspectiveCamera).fov = mobile ? 55 : 43;
    } else {
      desired.set(
        lerp(a.x, b.x),
        lerp(a.y, b.y),
        -actual.current * CHAMBER_SPACING + lerp(a.z, b.z) + (mobile ? 4.5 : 0),
      );
      desiredLook.set(
        mobile ? 0 : lerp(a.target[0], b.target[0]),
        lerp(a.target[1], b.target[1]),
        -actual.current * CHAMBER_SPACING + lerp(a.target[2], b.target[2]),
      );
      (camera as THREE.PerspectiveCamera).fov = lerp(a.fov, b.fov) + (mobile ? 11 : 0);
    }

    if (!reducedMotion && !captureMode) {
      desired.x += state.pointer.x * (mobile ? 0.06 : 0.28);
      desired.y += state.pointer.y * (mobile ? 0.04 : 0.16);
      desiredLook.x += state.pointer.x * 0.12;
      desiredLook.y += state.pointer.y * 0.08;
    }
    const damping = entered ? 5.0 : 2.2;
    if (captureMode) {
      camera.position.copy(desired);
      look.current.copy(desiredLook);
    } else {
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desired.x, damping, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desired.y, damping, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desired.z, damping, delta);
      look.current.x = THREE.MathUtils.damp(look.current.x, desiredLook.x, damping, delta);
      look.current.y = THREE.MathUtils.damp(look.current.y, desiredLook.y, damping, delta);
      look.current.z = THREE.MathUtils.damp(look.current.z, desiredLook.z, damping, delta);
    }
    camera.lookAt(look.current);
    camera.updateProjectionMatrix();

    const fogIndex = Math.min(5, Math.round(actual.current));
    background.copy(goldenHour ? fogColors[fogIndex] : twilight);
    if (scene.fog instanceof THREE.Fog) {
      if (captureMode) scene.fog.color.copy(background);
      else scene.fog.color.lerp(background, 1 - Math.exp(-delta * 1.8));
      scene.fog.near = captureMode ? (goldenHour ? 19 : 10) : THREE.MathUtils.damp(scene.fog.near, goldenHour ? 19 : 10, 2, delta);
      scene.fog.far = captureMode ? (goldenHour ? 64 : 42) : THREE.MathUtils.damp(scene.fog.far, goldenHour ? 64 : 42, 2, delta);
    }
    if (scene.background instanceof THREE.Color) {
      if (captureMode) scene.background.copy(background);
      else scene.background.lerp(background, 1 - Math.exp(-delta * 1.5));
    }
    else scene.background = background.clone();

    if (keyLight.current) {
      keyLight.current.position.set(10, 16, camera.position.z + 4);
      keyLight.current.intensity = THREE.MathUtils.damp(keyLight.current.intensity, goldenHour ? 3.4 : 1.2, 1.8, delta);
      keyLight.current.color.lerp(goldenHour ? warmSky : coolSky, 1 - Math.exp(-delta * 1.8));
      lightTarget.position.set(0, 0, camera.position.z - 12);
      lightTarget.updateMatrixWorld();
    }
    if (fillLight.current) {
      fillLight.current.position.set(-3, 5, camera.position.z - 5);
      fillLight.current.intensity = goldenHour ? 18 : 8;
    }
    if (hemisphere.current) {
      hemisphere.current.intensity = THREE.MathUtils.damp(hemisphere.current.intensity, goldenHour ? 1.45 : 0.65, 2, delta);
    }
    gl.toneMappingExposure = THREE.MathUtils.damp(gl.toneMappingExposure, goldenHour ? 1.12 : 0.78, 1.5, delta);
    gl.shadowMap.autoUpdate = false;
    shadowClock.current += delta;
    if (shadowClock.current > 0.2 && Math.abs(camera.position.z - desired.z) > 0.03) {
      gl.shadowMap.needsUpdate = true;
      shadowClock.current = 0;
    }
  });

  return (
    <>
      <primitive object={lightTarget} />
      <hemisphereLight ref={hemisphere} args={["#9db2bd", "#3d3328", 0.8]} />
      <directionalLight
        ref={keyLight}
        position={[10, 16, 18]}
        color="#9db4c6"
        intensity={1.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={14}
        shadow-camera-bottom={-10}
        shadow-camera-near={1}
        shadow-camera-far={55}
        shadow-bias={-0.0003}
      />
      <pointLight ref={fillLight} color="#ffd9a0" intensity={10} distance={24} decay={2} />
    </>
  );
}

function DustField() {
  const points = useRef<THREE.Points>(null);
  const texture = getParticleTexture();
  const positions = useMemo(() => {
    let seed = 1949;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const array = new Float32Array(520 * 3);
    for (let i = 0; i < 520; i++) {
      array[i * 3] = (random() - 0.5) * 19;
      array[i * 3 + 1] = random() * 8;
      array[i * 3 + 2] = 18 - random() * 160;
    }
    return array;
  }, []);
  useFrame((_, delta) => { if (points.current) points.current.rotation.y += delta * 0.002; });
  return (
    <points ref={points}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]} /></bufferGeometry>
      <pointsMaterial map={texture} color="#f6d49a" size={0.12} transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function ContinuousFoundation() {
  const floor = getFloorTexture();
  return (
    <mesh position={[0, -0.18, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[19.2, 172]} />
      <meshStandardMaterial map={floor} color="#8f8676" roughness={0.85} />
    </mesh>
  );
}

function WorldHotspots({ hotspots, onSelect }: { hotspots: ChamberHotspot[]; onSelect: (hotspot: ChamberHotspot) => void }) {
  return (
    <>
      {hotspots.map((hotspot) => (
        <Html
          key={hotspot.id}
          position={[hotspot.position_3d.x, hotspot.position_3d.y, hotspot.position_3d.z]}
          center
          zIndexRange={[18, 1]}
          className="world-hotspot"
        >
          <button
            type="button"
            className="world-hotspot-button"
            aria-label={`Recherche-Hotspot öffnen: ${hotspot.title}`}
            onClick={(event) => { event.stopPropagation(); onSelect(hotspot); }}
          >
            <Plus size={17} strokeWidth={1.5} />
            <span className="world-hotspot-label">{hotspot.title}</span>
          </button>
        </Html>
      ))}
    </>
  );
}

function SceneReadiness({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      const prepare = async () => {
        await document.fonts.ready;
        const chamberGroups: THREE.Object3D[] = [];
        scene.traverse((object) => {
          if (typeof object.userData.chamberIndex === "number") chamberGroups.push(object);
          const mesh = object as THREE.Mesh;
          const materials = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
          materials.forEach((material) => {
            const map = (material as THREE.MeshStandardMaterial).map;
            if (map) gl.initTexture(map);
          });
        });
        // Compile only the initially visible chambers. The remaining chambers compile
        // incrementally behind the corridor fog instead of blocking the entrance.
        gl.compile(scene, camera);
        if (!cancelled) {
          document.documentElement.dataset.sceneReady = "true";
          onReady();
          invalidate();
        }
      };
      prepare().catch((error) => {
        console.warn("Asynchronous shader precompile fell back to first-frame compilation.", error);
        if (!cancelled) onReady();
      });
    });
    return () => { cancelled = true; cancelAnimationFrame(frame); };
  }, [gl, scene, camera, invalidate, onReady]);
  return null;
}

export function ExhibitionCanvas(props: CanvasProps) {
  const { chambers, hotspots, activeIndex, progressRef, entered, goldenHour, captureMode, onReady, onHotspot, onFailure } = props;
  return (
    <CanvasErrorBoundary onFailure={onFailure}>
      <div className="canvas-shell" aria-hidden={!entered}>
        <Canvas
          frameloop={captureMode ? "demand" : "always"}
          dpr={captureMode ? 0.75 : [0.85, 1.35]}
          shadows={!captureMode}
          camera={{ position: [0, 3.3, 18.5], fov: 43, near: 0.1, far: 190 }}
          gl={{ antialias: !captureMode, alpha: false, powerPreference: "high-performance", stencil: false }}
          onCreated={({ gl, setDpr }) => {
            const debug = gl.getContext().getExtension("WEBGL_debug_renderer_info");
            const renderer = debug ? String(gl.getContext().getParameter(debug.UNMASKED_RENDERER_WEBGL)) : "";
            if (/swiftshader|llvmpipe|software/i.test(renderer)) {
              setDpr(0.65);
              gl.shadowMap.enabled = false;
            }
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.outputColorSpace = THREE.SRGBColorSpace;
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.domElement.addEventListener("webglcontextlost", (event) => { event.preventDefault(); onFailure(); });
          }}
        >
          <Suspense fallback={null}>
            <CameraRig chambers={chambers} progressRef={progressRef} entered={entered} goldenHour={goldenHour} captureMode={captureMode} />
            <ContinuousFoundation />
            <DustField />
            <HeroFacade entered={entered} instant={captureMode} />
            {CHAMBER_SCENES.map((Scene, index) => (
              Math.abs(index - activeIndex) <= 1 ? (
                <ChamberVisibility key={chambers[index].id} index={index} spacing={CHAMBER_SPACING} progressRef={progressRef}>
                  <Scene />
                  {entered && activeIndex === index && (
                    <WorldHotspots hotspots={hotspots.filter((h) => h.chamber_id === chambers[index].id)} onSelect={onHotspot} />
                  )}
                </ChamberVisibility>
              ) : null
            ))}
            <SceneReadiness onReady={onReady} />
          </Suspense>
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
