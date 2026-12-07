import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createBotanicalLeafGeometry,
  createSculptedPetalGeometry,
  createSepalGeometry,
} from './botanicalGeometry';
import { getLeafTextures, getSpeciesTextures } from './botanicalTextures';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5)); // ~137.508 deg

const SPECIES_CONFIG = {
  roseRed: {
    type: 'spiral',
    petalCount: 26,
    layers: 3,
    petalArgs: {
      width: 0.62,
      height: 0.78,
      cupDepth: 0.19,
      arch: 0.14,
      tipReflex: 0.22,
      ruffleAmp: 0.025,
      tipPointiness: 0.25,
      baseWidthRatio: 0.2,
    },
    budPitch: 0.12,
    openPitchOuter: 1.18,
    openPitchInner: 0.24,
    sheen: 0.9,
    sheenColor: '#ff4d6d',
    clearcoat: 0.08,
    roughness: 0.68,
    hasStamens: false,
  },
  peonyPink: {
    type: 'spiral',
    petalCount: 30,
    layers: 3,
    petalArgs: {
      width: 0.68,
      height: 0.82,
      cupDepth: 0.22,
      arch: 0.12,
      tipReflex: 0.12,
      ruffleAmp: 0.065,
      ruffleFreq: 6,
      tipPointiness: 0.15,
      baseWidthRatio: 0.25,
    },
    budPitch: 0.1,
    openPitchOuter: 1.12,
    openPitchInner: 0.34,
    sheen: 0.75,
    sheenColor: '#ffd6e5',
    clearcoat: 0.05,
    roughness: 0.64,
    hasStamens: true,
    stamenColor: '#f5c451',
    stamenCount: 18,
  },
  lilyWhite: {
    type: 'lily',
    petalCount: 6,
    petalArgs: {
      width: 0.56,
      height: 1.25,
      cupDepth: 0.1,
      arch: 0.18,
      tipReflex: 0.38,
      midribRidge: 0.06,
      ruffleAmp: 0.02,
      tipPointiness: 0.75,
      baseWidthRatio: 0.18,
    },
    budPitch: 0.08,
    openPitchOuter: 1.08,
    openPitchInner: 0.92,
    sheen: 0.35,
    sheenColor: '#ffffff',
    clearcoat: 0.32,
    roughness: 0.38,
    hasStamens: true,
    stamenColor: '#c95f18',
    stamenCount: 6,
  },
  purple: {
    type: 'whorl',
    petalCount: 10,
    petalArgs: {
      width: 0.62,
      height: 0.92,
      cupDepth: 0.11,
      arch: 0.12,
      tipReflex: 0.2,
      ruffleAmp: 0.035,
      tipPointiness: 0.38,
      baseWidthRatio: 0.2,
    },
    budPitch: 0.1,
    openPitchOuter: 1.22,
    openPitchInner: 0.95,
    sheen: 0.88,
    sheenColor: '#d09eff',
    clearcoat: 0.06,
    roughness: 0.65,
    hasStamens: true,
    stamenColor: '#f4c542',
    stamenCount: 16,
  },
  yellow: {
    type: 'spiral',
    petalCount: 24,
    layers: 3,
    petalArgs: {
      width: 0.56,
      height: 0.74,
      cupDepth: 0.2,
      arch: 0.1,
      tipReflex: 0.1,
      ruffleAmp: 0.03,
      tipPointiness: 0.2,
      baseWidthRatio: 0.24,
    },
    budPitch: 0.1,
    openPitchOuter: 1.05,
    openPitchInner: 0.26,
    sheen: 0.65,
    sheenColor: '#fff0a8',
    clearcoat: 0.12,
    roughness: 0.55,
    hasStamens: true,
    stamenColor: '#d97706',
    stamenCount: 14,
  },
  tulipPink: {
    type: 'tulip',
    petalCount: 6,
    petalArgs: {
      width: 0.66,
      height: 1.08,
      cupDepth: 0.26,
      arch: 0.05,
      tipReflex: 0.04,
      ruffleAmp: 0.01,
      tipPointiness: 0.32,
      baseWidthRatio: 0.28,
    },
    budPitch: 0.06,
    openPitchOuter: 0.44,
    openPitchInner: 0.3,
    sheen: 0.4,
    sheenColor: '#ffd4e5',
    clearcoat: 0.38,
    roughness: 0.34,
    hasStamens: true,
    stamenColor: '#422038',
    stamenCount: 6,
  },
};

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Renders a single botanically detailed 3D flower + curved stem + veined leaves.
 * Driven by a shared progressRef (0 = closed bud, 1 = full bloom).
 */
export default function FlowerSpecies3D({
  species = 'roseRed',
  headPosition = [0, 2, 0],
  headRotation = [0.2, 0, 0],
  headScale = 1,
  stemBase = [0, -2.5, 0],
  stemMid = [0, -0.3, 0],
  bloomWindow = [0, 0.55],
  progressRef,
  swayOffset = 0,
}) {
  const spec = SPECIES_CONFIG[species] || SPECIES_CONFIG.roseRed;

  const groupRef = useRef(null);
  const headRef = useRef(null);
  const stemRef = useRef(null);
  const petalRefs = useRef([]);
  const sepalRefs = useRef([]);
  const stamenGroupRef = useRef(null);
  const leafRefs = useRef([]);

  const petalTextures = useMemo(() => getSpeciesTextures(species), [species]);
  const leafTextures = useMemo(() => getLeafTextures(), []);

  const petalGeometry = useMemo(
    () => createSculptedPetalGeometry(spec.petalArgs),
    [spec.petalArgs]
  );
  const sepalGeometry = useMemo(() => createSepalGeometry(0.18, 0.44), []);
  const leafGeometry = useMemo(() => createBotanicalLeafGeometry(0.45, 0.92), []);

  const petalMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: petalTextures.map,
        bumpMap: petalTextures.bumpMap,
        bumpScale: 0.028,
        roughnessMap: petalTextures.roughnessMap,
        roughness: spec.roughness,
        metalness: 0.0,
        sheen: spec.sheen,
        sheenRoughness: 0.52,
        sheenColor: new THREE.Color(spec.sheenColor),
        clearcoat: spec.clearcoat,
        clearcoatRoughness: 0.35,
        side: THREE.DoubleSide,
        transparent: false,
      }),
    [petalTextures, spec.clearcoat, spec.roughness, spec.sheen, spec.sheenColor]
  );

  const leafMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: leafTextures.map,
        bumpMap: leafTextures.bumpMap,
        bumpScale: 0.025,
        roughness: 0.45,
        metalness: 0.0,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
        side: THREE.DoubleSide,
      }),
    [leafTextures]
  );

  const stemMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2d5c36',
        roughness: 0.62,
        metalness: 0.02,
      }),
    []
  );

  // Build curved 3D stem from stemBase -> stemMid -> headPosition
  const { stemGeometry, leafPlacements } = useMemo(() => {
    const p0 = new THREE.Vector3(...stemBase);
    const p1 = new THREE.Vector3(...stemMid);
    const p2 = new THREE.Vector3(...headPosition);
    const curve = new THREE.CatmullRomCurve3([p0, p1, p2]);
    const tube = new THREE.TubeGeometry(curve, 24, 0.045, 8, false);

    // Place 2 leaves along the upper-middle stem
    const l1Pos = curve.getPoint(0.46);
    const l2Pos = curve.getPoint(0.68);
    const placements = [
      {
        pos: [l1Pos.x, l1Pos.y, l1Pos.z],
        rot: [0.4, swayOffset + 0.6, -0.75],
        scale: 0.85,
      },
      {
        pos: [l2Pos.x, l2Pos.y, l2Pos.z],
        rot: [0.35, swayOffset + 3.4, 0.75],
        scale: 0.72,
      },
    ];

    return { stemGeometry: tube, leafPlacements: placements };
  }, [headPosition, stemBase, stemMid, swayOffset]);

  // Precompute botanical petal descriptors
  const petals = useMemo(() => {
    const items = [];
    const count = spec.petalCount;

    for (let i = 0; i < count; i += 1) {
      // Normalized index: 0 = innermost, 1 = outermost
      const norm = count > 1 ? i / (count - 1) : 0;
      const isOuterFirst = 1 - norm; // outer petals open earlier

      let azimuth = 0;
      let radialOffset = 0.04;
      let yOffset = 0;
      let scale = 1;

      if (spec.type === 'spiral') {
        azimuth = i * GOLDEN_ANGLE;
        radialOffset = 0.03 + norm * 0.14;
        yOffset = (1 - norm) * 0.08;
        scale = 0.58 + norm * 0.48;
      } else if (spec.type === 'lily' || spec.type === 'tulip') {
        const isOuterWhorl = i < 3;
        azimuth = (i % 3) * ((Math.PI * 2) / 3) + (isOuterWhorl ? 0 : Math.PI / 3);
        radialOffset = isOuterWhorl ? 0.09 : 0.055;
        yOffset = isOuterWhorl ? 0 : 0.03;
        scale = isOuterWhorl ? 1.0 : 0.92;
      } else {
        // Whorl (Purple flower)
        const isOuterWhorl = i % 2 === 0;
        azimuth = (i / count) * Math.PI * 2;
        radialOffset = isOuterWhorl ? 0.1 : 0.06;
        yOffset = isOuterWhorl ? 0 : 0.03;
        scale = isOuterWhorl ? 1.02 : 0.88;
      }

      const targetPitch =
        spec.openPitchInner + (spec.openPitchOuter - spec.openPitchInner) * norm;

      items.push({
        index: i,
        azimuth,
        radialOffset,
        yOffset,
        scale,
        budPitch: spec.budPitch + norm * 0.08,
        targetPitch,
        // Outer petals start opening at localProgress=0.1, inner petals finish by 1.0
        openStart: 0.05 + isOuterFirst * 0.42,
        openEnd: Math.min(1.0, 0.58 + isOuterFirst * 0.42),
      });
    }
    return items;
  }, [spec]);

  const stamens = useMemo(() => {
    if (!spec.hasStamens) return [];
    const count = spec.stamenCount || 10;
    return Array.from({ length: count }, (_, idx) => {
      const angle = (idx / count) * Math.PI * 2;
      const tilt = species === 'lilyWhite' ? 0.38 : 0.25 + (idx % 2) * 0.14;
      const length = species === 'lilyWhite' ? 0.72 : 0.34;
      return { angle, tilt, length };
    });
  }, [spec.hasStamens, spec.stamenCount, species]);

  // Frame loop: smoothly interpolate 3D petal unfolding + organic breathing sway
  useFrame(({ clock }) => {
    const globalP = progressRef ? progressRef.current : 1;
    const [winStart, winEnd] = bloomWindow;
    const localP = smoothstep(winStart, winEnd, globalP);

    const t = clock.getElapsedTime();
    const sway = Math.sin(t * 0.85 + swayOffset) * 0.022 * Math.min(1, localP * 1.4);

    if (groupRef.current) {
      groupRef.current.rotation.z = sway;
      groupRef.current.rotation.x = Math.cos(t * 0.7 + swayOffset) * 0.015 * localP;
    }

    // Stem & head scale emergence
    const stemP = smoothstep(0.0, 0.35, localP);
    if (stemRef.current) {
      stemRef.current.scale.set(
        0.3 + 0.7 * stemP,
        Math.max(0.001, stemP),
        0.3 + 0.7 * stemP
      );
    }

    const headP = smoothstep(0.12, 0.55, localP);
    if (headRef.current) {
      const s = headScale * (0.22 + 0.78 * headP);
      headRef.current.scale.set(s, s, s);
      headRef.current.visible = localP > 0.02;
    }

    // Leaves unfold along stem
    const leafP = smoothstep(0.28, 0.72, localP);
    leafRefs.current.forEach((leaf, idx) => {
      if (!leaf) return;
      const baseScale = leafPlacements[idx]?.scale || 0.8;
      const s = baseScale * leafP;
      leaf.scale.set(s, s, s);
      leaf.visible = leafP > 0.02;
    });

    // Sepals peel back as bud opens
    const sepalP = smoothstep(0.15, 0.65, localP);
    sepalRefs.current.forEach((sepal) => {
      if (!sepal) return;
      sepal.rotation.x = 0.2 + sepalP * 1.35;
    });

    // Individual 3D petal unfolding (outer -> inner)
    for (let i = 0; i < petals.length; i += 1) {
      const mesh = petalRefs.current[i];
      if (!mesh) continue;
      const p = petals[i];
      const petalP = smoothstep(p.openStart, p.openEnd, localP);
      const pitch = p.budPitch + (p.targetPitch - p.budPitch) * petalP;
      const s = p.scale * (0.45 + 0.55 * petalP);

      mesh.rotation.x = pitch;
      mesh.scale.set(s, s, s);
    }

    // Stamens emerge smoothly as center opens
    if (stamenGroupRef.current) {
      const stamenP = smoothstep(0.48, 0.95, localP);
      stamenGroupRef.current.scale.set(stamenP, stamenP, stamenP);
      stamenGroupRef.current.visible = stamenP > 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Curved 3D Stem */}
      <mesh
        ref={stemRef}
        geometry={stemGeometry}
        material={stemMaterial}
        castShadow
        receiveShadow
      />

      {/* Veined 3D Leaves */}
      {leafPlacements.map((lp, idx) => (
        <mesh
          key={`leaf-${idx}`}
          ref={(el) => {
            leafRefs.current[idx] = el;
          }}
          geometry={leafGeometry}
          material={leafMaterial}
          position={lp.pos}
          rotation={lp.rot}
          castShadow
          receiveShadow
        />
      ))}

      {/* Sculpted 3D Flower Head */}
      <group ref={headRef} position={headPosition} rotation={headRotation}>
        {/* Green Calyx Sepals */}
        {Array.from({ length: 5 }).map((_, sIdx) => (
          <group key={`sepal-${sIdx}`} rotation={[0, (sIdx / 5) * Math.PI * 2, 0]}>
            <mesh
              ref={(el) => {
                sepalRefs.current[sIdx] = el;
              }}
              geometry={sepalGeometry}
              material={stemMaterial}
              position={[0, -0.04, 0.07]}
              castShadow
            />
          </group>
        ))}

        {/* Layered 3D Petals */}
        {petals.map((p, idx) => (
          <group key={`petal-wrap-${idx}`} rotation={[0, p.azimuth, 0]}>
            <mesh
              ref={(el) => {
                petalRefs.current[idx] = el;
              }}
              geometry={petalGeometry}
              material={petalMaterial}
              position={[0, p.yOffset, p.radialOffset]}
              castShadow
              receiveShadow
            />
          </group>
        ))}

        {/* Realistic Stamens & Pistil */}
        {spec.hasStamens && (
          <group ref={stamenGroupRef} position={[0, 0.06, 0]}>
            {/* Central ovary / pistil */}
            <mesh position={[0, species === 'lilyWhite' ? 0.34 : 0.12, 0]}>
              <cylinderGeometry
                args={[0.02, 0.045, species === 'lilyWhite' ? 0.7 : 0.25, 8]}
              />
              <meshStandardMaterial color="#8fb359" roughness={0.5} />
            </mesh>

            {stamens.map((st, idx) => (
              <group key={`stamen-${idx}`} rotation={[0, st.angle, 0]}>
                <group rotation={[st.tilt, 0, 0]}>
                  <mesh position={[0, st.length * 0.5, 0]}>
                    <cylinderGeometry args={[0.008, 0.012, st.length, 6]} />
                    <meshStandardMaterial
                      color={species === 'lilyWhite' ? '#dbe8b5' : '#f4d58d'}
                      roughness={0.4}
                    />
                  </mesh>
                  <mesh position={[0, st.length, 0]} rotation={[0.4, 0, 0]}>
                    <capsuleGeometry args={[0.028, 0.065, 4, 8]} />
                    <meshStandardMaterial
                      color={spec.stamenColor}
                      roughness={0.7}
                    />
                  </mesh>
                </group>
              </group>
            ))}
          </group>
        )}
      </group>
    </group>
  );
}
