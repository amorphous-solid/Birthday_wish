
import { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from '@react-three/drei';
import * as THREE from 'three';

import FlowerSpecies3D from './FlowerSpecies3D';

// ======================================================
// BOUQUET ARRANGEMENT
// Original 12-flower arrangement preserved
// ======================================================

const BOUQUET_ARRANGEMENT = [
  {
    id: 'rose-center',
    species: 'roseRed',
    headPosition: [0, 1.55, 0.25],
    headRotation: [0.22, 0.1, 0],
    headScale: 1.05,
    stemBase: [0, -2.55, 0],
    stemMid: [0, -0.35, 0.12],
    bloomWindow: [0, 0.42],
    swayOffset: 0.2,
  },
  {
    id: 'peony-left',
    species: 'peonyPink',
    headPosition: [-1.15, 1.28, 0.12],
    headRotation: [0.28, 0.35, 0.28],
    headScale: 1,
    stemBase: [-0.08, -2.55, -0.04],
    stemMid: [-0.45, -0.45, 0.06],
    bloomWindow: [0.1, 0.52],
    swayOffset: 1.1,
  },
  {
    id: 'lily-right',
    species: 'lilyWhite',
    headPosition: [1.18, 1.42, 0.18],
    headRotation: [0.35, -0.4, -0.28],
    headScale: 0.92,
    stemBase: [0.08, -2.55, -0.02],
    stemMid: [0.48, -0.4, 0.08],
    bloomWindow: [0.18, 0.6],
    swayOffset: 2,
  },
  {
    id: 'tulip-top-left',
    species: 'tulipPink',
    headPosition: [-0.62, 1.98, -0.32],
    headRotation: [0.14, 0.18, 0.14],
    headScale: 0.95,
    stemBase: [-0.04, -2.55, -0.08],
    stemMid: [-0.26, -0.2, -0.18],
    bloomWindow: [0.24, 0.65],
    swayOffset: 2.9,
  },
  {
    id: 'purple-top-right',
    species: 'purple',
    headPosition: [0.64, 1.94, -0.28],
    headRotation: [0.22, -0.25, -0.16],
    headScale: 0.95,
    stemBase: [0.05, -2.55, -0.08],
    stemMid: [0.28, -0.22, -0.15],
    bloomWindow: [0.3, 0.7],
    swayOffset: 3.7,
  },
  {
    id: 'yellow-front-left',
    species: 'yellow',
    headPosition: [-0.68, 0.68, 0.68],
    headRotation: [0.46, 0.28, 0.2],
    headScale: 0.9,
    stemBase: [-0.06, -2.55, 0.06],
    stemMid: [-0.28, -0.7, 0.34],
    bloomWindow: [0.36, 0.76],
    swayOffset: 4.3,
  },
  {
    id: 'rose-front-right',
    species: 'roseRed',
    headPosition: [0.74, 0.66, 0.66],
    headRotation: [0.44, -0.28, -0.2],
    headScale: 0.92,
    stemBase: [0.06, -2.55, 0.06],
    stemMid: [0.3, -0.7, 0.32],
    bloomWindow: [0.42, 0.82],
    swayOffset: 5.1,
  },
  {
    id: 'lily-far-left',
    species: 'lilyWhite',
    headPosition: [-1.58, 0.56, -0.1],
    headRotation: [0.42, 0.52, 0.42],
    headScale: 0.85,
    stemBase: [-0.1, -2.55, -0.04],
    stemMid: [-0.68, -0.75, -0.05],
    bloomWindow: [0.48, 0.86],
    swayOffset: 0.9,
  },
  {
    id: 'peony-far-right',
    species: 'peonyPink',
    headPosition: [1.56, 0.62, -0.04],
    headRotation: [0.38, -0.45, -0.36],
    headScale: 0.9,
    stemBase: [0.1, -2.55, -0.02],
    stemMid: [0.65, -0.72, -0.02],
    bloomWindow: [0.54, 0.9],
    swayOffset: 1.7,
  },
  {
    id: 'tulip-front-center',
    species: 'tulipPink',
    headPosition: [0.04, 0.42, 0.85],
    headRotation: [0.52, 0.05, -0.04],
    headScale: 0.92,
    stemBase: [0, -2.55, 0.08],
    stemMid: [0.02, -0.85, 0.42],
    bloomWindow: [0.6, 0.94],
    swayOffset: 2.5,
  },
  {
    id: 'purple-side-left',
    species: 'purple',
    headPosition: [-1.34, 1.56, -0.45],
    headRotation: [0.24, 0.42, 0.3],
    headScale: 0.86,
    stemBase: [-0.08, -2.55, -0.1],
    stemMid: [-0.55, -0.35, -0.22],
    bloomWindow: [0.64, 0.97],
    swayOffset: 3.3,
  },
  {
    id: 'yellow-side-right',
    species: 'yellow',
    headPosition: [1.34, 1.58, -0.42],
    headRotation: [0.24, -0.38, -0.28],
    headScale: 0.88,
    stemBase: [0.08, -2.55, -0.1],
    stemMid: [0.56, -0.35, -0.2],
    bloomWindow: [0.68, 1],
    swayOffset: 4.8,
  },
];

// ======================================================
// SILK RIBBON
// ======================================================

function SilkRibbonWrap({ progressRef }) {
  const wrapRef = useRef(null);

  const ribbonMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#d99bb6',
        roughness: 0.35,
        metalness: 0.08,
        sheen: 0.95,
        sheenColor: new THREE.Color('#E8CF93'),
        sheenRoughness: 0.3,
      }),
    []
  );

  useFrame(() => {
    if (!wrapRef.current) return;

    const p = progressRef ? progressRef.current : 1;
    const s = Math.min(1, Math.max(0.01, p * 2.2));

    wrapRef.current.scale.setScalar(s);
    wrapRef.current.visible = p > 0.05;
  });

  return (
    <group ref={wrapRef} position={[0, -1.65, 0.02]}>
      <mesh material={ribbonMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.22, 0.32, 24]} />
      </mesh>

      <mesh
        position={[-0.22, 0.02, 0.16]}
        rotation={[0.2, 0.3, 0.5]}
        material={ribbonMat}
      >
        <torusGeometry args={[0.14, 0.045, 12, 24]} />
      </mesh>

      <mesh
        position={[0.22, 0.02, 0.16]}
        rotation={[0.2, -0.3, -0.5]}
        material={ribbonMat}
      >
        <torusGeometry args={[0.14, 0.045, 12, 24]} />
      </mesh>

      <mesh position={[0, 0.02, 0.22]} material={ribbonMat}>
        <sphereGeometry args={[0.07, 16, 16]} />
      </mesh>
    </group>
  );
}

// ======================================================
// MAIN BOUQUET
// ======================================================

function BouquetGroup({ progressRef, isMobile }) {
  const rootRef = useRef(null);

  // Gentle organic floating movement.
  // Manual camera controls remain independent.
  useFrame(({ clock }) => {
    if (!rootRef.current) return;

    const t = clock.getElapsedTime();

    const targetY = Math.sin(t * 0.25) * 0.045;
    const targetX = Math.sin(t * 0.2) * 0.025;

    rootRef.current.rotation.y +=
      (targetY - rootRef.current.rotation.y) * 0.025;

    rootRef.current.rotation.x +=
      (targetX - rootRef.current.rotation.x) * 0.025;
  });

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {BOUQUET_ARRANGEMENT.map((item) => (
        <FlowerSpecies3D
          key={item.id}
          species={item.species}
          headPosition={item.headPosition}
          headRotation={item.headRotation}
          headScale={item.headScale}
          stemBase={item.stemBase}
          stemMid={item.stemMid}
          bloomWindow={item.bloomWindow}
          progressRef={progressRef}
          swayOffset={item.swayOffset}
        />
      ))}

      <SilkRibbonWrap progressRef={progressRef} />

      <Sparkles
        count={isMobile ? 28 : 55}
        scale={[5.2, 4.4, 3.4]}
        position={[0, 0.9, 0.3]}
        size={1.8}
        speed={0.28}
        opacity={0.45}
        color="#E8CF93"
      />
    </group>
  );
}

// ======================================================
// BOUQUET 3D SCENE
// ======================================================

export default function BouquetScene3D({
  progressRef,
  isMobile = false,
}) {
  const cameraPosition = isMobile
    ? [0, 0.1, 8.2]
    : [0, 0.1, 7.1];

  const mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE,
  };

  return (
    <Canvas
      shadows
      dpr={isMobile ? [1, 1.5] : [1, 2]}
      camera={{
        position: cameraPosition,
        fov: isMobile ? 48 : 46,
        near: 0.1,
        far: 100,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        touchAction: 'none',
      }}
    >
      <Suspense fallback={null}>
        {/* Botanical studio lighting */}

        <ambientLight intensity={0.42} color="#e9d8f4" />

        <directionalLight
          position={[3.5, 5.5, 4.5]}
          intensity={2.4}
          color="#fff4e4"
          castShadow
          shadow-mapSize-width={isMobile ? 1024 : 2048}
          shadow-mapSize-height={isMobile ? 1024 : 2048}
          shadow-camera-near={1}
          shadow-camera-far={16}
          shadow-camera-left={-3.5}
          shadow-camera-right={3.5}
          shadow-camera-top={3.5}
          shadow-camera-bottom={-3.5}
          shadow-bias={-0.0005}
        />

        <directionalLight
          position={[-4, 2.5, 3]}
          intensity={0.95}
          color="#d6b4f0"
        />

        <spotLight
          position={[0, 3.8, -4.2]}
          angle={0.7}
          penumbra={0.9}
          intensity={3.2}
          color="#ffd1dc"
        />

        <pointLight
          position={[0, 1.2, -2.5]}
          intensity={1.6}
          color="#E8CF93"
          distance={8}
        />

        {/* Procedural studio environment */}

        <Environment resolution={128}>
          <Lightformer
            form="circle"
            intensity={2.2}
            color="#fff5e6"
            position={[3, 4, 4]}
            scale={3}
          />

          <Lightformer
            form="ring"
            intensity={1.4}
            color="#f0b6d2"
            position={[-3, 2, -2]}
            scale={4}
          />

          <Lightformer
            form="rect"
            intensity={0.9}
            color="#c7b8ea"
            position={[0, -3, 2]}
            scale={[6, 2, 1]}
          />
        </Environment>

        {/* Flowers */}

        <BouquetGroup
          progressRef={progressRef}
          isMobile={isMobile}
        />

        {/* Interactive camera controls */}

        <OrbitControls
          makeDefault
          enableZoom={false}
          enablePan={true}
          enableRotate={true}
          screenSpacePanning={true}
          mouseButtons={mouseButtons}
          touches={{
            ONE: THREE.TOUCH.ROTATE,
            TWO: THREE.TOUCH.DOLLY_PAN,
          }}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.75}
          minAzimuthAngle={-Infinity}
          maxAzimuthAngle={Infinity}
          dampingFactor={0.08}
          enableDamping={true}
          target={[0, 0, 0]}
        />
      </Suspense>
    </Canvas>
  );
}
