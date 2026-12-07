import * as THREE from 'three';

/**
 * Builds a sculpted 3D petal BufferGeometry with botanical silhouette,
 * transverse cupping, longitudinal arch, tip reflex, and optional ruffled edges.
 * Base sits at (0, 0, 0) extending upward along +Y.
 */
export function createSculptedPetalGeometry({
  width = 0.6,
  height = 0.85,
  widthSegments = 16,
  heightSegments = 20,
  cupDepth = 0.16,
  arch = 0.12,
  tipReflex = 0.18,
  ruffleAmp = 0.0,
  ruffleFreq = 5,
  midribRidge = 0.0,
  tipPointiness = 0.35,
  baseWidthRatio = 0.22,
} = {}) {
  const geom = new THREE.PlaneGeometry(width, height, widthSegments, heightSegments);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;

  for (let i = 0; i < pos.count; i += 1) {
    // Normalize u in [-1, 1] across width, v in [0, 1] from base to tip
    const rawX = pos.getX(i);
    const rawY = pos.getY(i) + height * 0.5;
    const u = rawX / (width * 0.5);
    const v = Math.max(0, Math.min(1, rawY / height));

    // Botanical petal width profile: narrow claw at base, broad belly, tapered or rounded tip
    const belly = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const tipTaper = Math.pow(1 - Math.pow(v, 2.2), tipPointiness);
    const profileWidth = baseWidthRatio * (1 - v) + belly * tipTaper * (1 - baseWidthRatio * 0.3);

    const x = rawX * profileWidth;
    const y = rawY;

    // Transverse cupping (concave bowl facing +Z)
    const cup = (1 - u * u) * -cupDepth * Math.sin(v * Math.PI * 0.88);

    // Longitudinal arch + graceful backward curl (reflex) near the tip
    const curveZ =
      Math.sin(v * Math.PI * 0.75) * arch -
      Math.pow(Math.max(0, v - 0.55) / 0.45, 2.1) * tipReflex;

    // Optional central midrib ridge (strong on lilies)
    const ridge = midribRidge * Math.exp(-u * u * 16) * Math.sin(v * Math.PI);

    // Optional ruffled outer margin (peonies & outer rose petals)
    const edgeFactor = Math.pow(Math.abs(u), 1.6) * Math.pow(v, 1.4);
    const ruffle = ruffleAmp * edgeFactor * Math.sin(u * ruffleFreq * Math.PI + v * 4);

    pos.setXYZ(i, x, y, cup + curveZ + ridge + ruffle);
    uv.setXY(i, u * 0.5 + 0.5, v);
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a 3D curved botanical leaf with central V-fold crease and natural droop.
 */
export function createBotanicalLeafGeometry(width = 0.42, length = 0.85) {
  const geom = new THREE.PlaneGeometry(width, length, 10, 14);
  const pos = geom.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const rawX = pos.getX(i);
    const rawY = pos.getY(i) + length * 0.5;
    const u = rawX / (width * 0.5);
    const v = Math.max(0, Math.min(1, rawY / length));

    // Ovate-lanceolate leaf outline with subtle serration
    const serration = 1 + 0.05 * Math.sin(v * Math.PI * 10) * Math.sin(v * Math.PI);
    const outline = Math.sin(Math.pow(v, 0.78) * Math.PI) * serration;

    const x = rawX * outline;
    const y = rawY;

    // Central V-fold + graceful downward arch along length
    const vFold = Math.abs(u) * 0.055 * Math.sin(v * Math.PI);
    const archZ = -Math.pow(v, 1.7) * 0.22;

    pos.setXYZ(i, x, y, vFold + archZ);
  }

  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a pointed green calyx sepal for the base of a flower head.
 */
export function createSepalGeometry(width = 0.16, height = 0.42) {
  return createSculptedPetalGeometry({
    width,
    height,
    widthSegments: 6,
    heightSegments: 10,
    cupDepth: 0.04,
    arch: 0.06,
    tipReflex: 0.14,
    tipPointiness: 0.9,
    baseWidthRatio: 0.65,
  });
}
