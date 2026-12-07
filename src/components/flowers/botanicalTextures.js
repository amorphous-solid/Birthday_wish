import * as THREE from 'three';

const textureCache = new Map();

/**
 * Draws organic radiating botanical veins onto a 2D canvas for bump/roughness maps.
 */
function createPetalBumpAndRoughness(size = 512, options = {}) {
  const { veinIntensity = 0.55, ruffleVeins = 14, baseRoughness = 165 } = options;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Neutral bump base
  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  // Base roughness
  rCtx.fillStyle = `rgb(${baseRoughness}, ${baseRoughness}, ${baseRoughness})`;
  rCtx.fillRect(0, 0, size, size);

  // Subtle cellular micro-texture
  for (let i = 0; i < 2400; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.8 + Math.random() * 1.8;
    const v = 120 + Math.floor(Math.random() * 18);
    bCtx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.28)`;
    bCtx.beginPath();
    bCtx.arc(x, y, r, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Radiating botanical veins from petal base (bottom center) to tip (top)
  const originX = size * 0.5;
  const originY = size * 1.02;

  for (let i = -ruffleVeins; i <= ruffleVeins; i += 1) {
    const t = i / ruffleVeins;
    const endX = originX + t * size * 0.48;
    const endY = size * (0.04 + Math.abs(t) * 0.14);
    const ctrlX = originX + t * size * 0.22;
    const ctrlY = size * 0.52;

    const alpha = veinIntensity * (1 - Math.abs(t) * 0.45);

    // Light ridge
    bCtx.strokeStyle = `rgba(215, 215, 215, ${alpha})`;
    bCtx.lineWidth = Math.abs(i) <= 1 ? 2.4 : 1.1;
    bCtx.beginPath();
    bCtx.moveTo(originX, originY);
    bCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    bCtx.stroke();

    // Adjacent dark groove for crisp normal/bump relief
    bCtx.strokeStyle = `rgba(75, 75, 75, ${alpha * 0.65})`;
    bCtx.lineWidth = 0.9;
    bCtx.beginPath();
    bCtx.moveTo(originX + 1.5, originY);
    bCtx.quadraticCurveTo(ctrlX + 1.5, ctrlY, endX + 1.5, endY);
    bCtx.stroke();

    // Roughness variation along veins
    rCtx.strokeStyle = `rgba(${Math.max(70, baseRoughness - 40)}, ${Math.max(70, baseRoughness - 40)}, ${Math.max(70, baseRoughness - 40)}, 0.45)`;
    rCtx.lineWidth = 1.4;
    rCtx.beginPath();
    rCtx.moveTo(originX, originY);
    rCtx.quadraticCurveTo(ctrlX, ctrlY, endX, endY);
    rCtx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.ClampToEdgeWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;

  return { bumpMap, roughnessMap };
}

/**
 * Generates an organic multi-stop botanical color texture for a flower species.
 */
function createPetalColorMap(size = 512, spec = {}) {
  const {
    baseColor = '#6b0f24',
    midColor = '#c9184a',
    tipColor = '#ff4d6d',
    veinTint = 'rgba(80, 0, 20, 0.18)',
    speckles = false,
    speckleColor = '#9b2242',
    midribTint = null,
  } = spec;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base-to-tip longitudinal gradient (v=0 is bottom/base, v=1 is top/tip in UV)
  // In Canvas, y=0 is top (tip), y=size is bottom (base)
  const grad = ctx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, baseColor);
  grad.addColorStop(0.32, midColor);
  grad.addColorStop(0.82, tipColor);
  grad.addColorStop(1, tipColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Radial warmth/blush toward edges
  const edgeGrad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.55,
    size * 0.1,
    size * 0.5,
    size * 0.5,
    size * 0.55
  );
  edgeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
  edgeGrad.addColorStop(1, 'rgba(255, 235, 240, 0.14)');
  ctx.fillStyle = edgeGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle colored veins
  const originX = size * 0.5;
  const originY = size * 1.02;
  for (let i = -12; i <= 12; i += 1) {
    const t = i / 12;
    ctx.strokeStyle = veinTint;
    ctx.lineWidth = Math.abs(i) <= 1 ? 2 : 0.9;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.quadraticCurveTo(
      originX + t * size * 0.22,
      size * 0.52,
      originX + t * size * 0.46,
      size * (0.05 + Math.abs(t) * 0.12)
    );
    ctx.stroke();
  }

  // Optional central midrib tint (e.g. chartreuse green throat on white lily)
  if (midribTint) {
    const midGrad = ctx.createLinearGradient(0, size, 0, size * 0.25);
    midGrad.addColorStop(0, midribTint);
    midGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = midGrad;
    ctx.beginPath();
    ctx.moveTo(size * 0.44, size);
    ctx.quadraticCurveTo(size * 0.5, size * 0.35, size * 0.5, size * 0.2);
    ctx.quadraticCurveTo(size * 0.5, size * 0.35, size * 0.56, size);
    ctx.closePath();
    ctx.fill();
  }

  // Optional botanical speckles (e.g. Stargazer/Oriental lily spots)
  if (speckles) {
    ctx.fillStyle = speckleColor;
    for (let i = 0; i < 65; i += 1) {
      const dist = 0.18 + Math.random() * 0.42;
      const spread = (Math.random() - 0.5) * 0.28;
      const x = size * (0.5 + spread);
      const y = size * (1 - dist);
      const r = 1.2 + Math.random() * 2.3;
      ctx.globalAlpha = 0.35 + Math.random() * 0.45;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  return map;
}

/**
 * Generates botanical leaf textures (color + herringbone veins bump).
 */
export function getLeafTextures() {
  if (textureCache.has('leaf')) {
    return textureCache.get('leaf');
  }

  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  const grad = cCtx.createLinearGradient(0, size, 0, 0);
  grad.addColorStop(0, '#1e4226');
  grad.addColorStop(0.5, '#2d5e37');
  grad.addColorStop(1, '#447e49');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = 'rgb(128, 128, 128)';
  bCtx.fillRect(0, 0, size, size);

  // Central midrib
  cCtx.strokeStyle = '#5f9c60';
  cCtx.lineWidth = 4;
  cCtx.beginPath();
  cCtx.moveTo(size * 0.5, size);
  cCtx.lineTo(size * 0.5, 0);
  cCtx.stroke();

  bCtx.strokeStyle = 'rgb(220, 220, 220)';
  bCtx.lineWidth = 5;
  bCtx.beginPath();
  bCtx.moveTo(size * 0.5, size);
  bCtx.lineTo(size * 0.5, 0);
  bCtx.stroke();

  // Herringbone lateral veins
  for (let i = 1; i <= 10; i += 1) {
    const y = size * (1 - i / 11);
    const len = size * 0.42 * Math.sin((i / 11) * Math.PI);

    [-1, 1].forEach((dir) => {
      cCtx.strokeStyle = 'rgba(130, 195, 130, 0.35)';
      cCtx.lineWidth = 1.6;
      cCtx.beginPath();
      cCtx.moveTo(size * 0.5, y);
      cCtx.quadraticCurveTo(size * 0.5 + dir * len * 0.5, y - 10, size * 0.5 + dir * len, y - 34);
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
      bCtx.lineWidth = 2;
      bCtx.beginPath();
      bCtx.moveTo(size * 0.5, y);
      bCtx.quadraticCurveTo(size * 0.5 + dir * len * 0.5, y - 10, size * 0.5 + dir * len, y - 34);
      bCtx.stroke();
    });
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);

  const bundle = { map, bumpMap };
  textureCache.set('leaf', bundle);
  return bundle;
}

const SPECIES_SPECS = {
  roseRed: {
    baseColor: '#4a0616',
    midColor: '#9e0b2b',
    tipColor: '#d91e41',
    veinTint: 'rgba(60, 0, 15, 0.22)',
    baseRoughness: 185,
    veinIntensity: 0.5,
  },
  peonyPink: {
    baseColor: '#b53f6e',
    midColor: '#eb8db5',
    tipColor: '#ffdce9',
    veinTint: 'rgba(180, 70, 120, 0.16)',
    baseRoughness: 175,
    veinIntensity: 0.6,
  },
  lilyWhite: {
    baseColor: '#c9d99a',
    midColor: '#f4f0f8',
    tipColor: '#ffffff',
    veinTint: 'rgba(195, 185, 210, 0.22)',
    midribTint: 'rgba(165, 205, 110, 0.65)',
    speckles: true,
    speckleColor: '#b04872',
    baseRoughness: 105,
    veinIntensity: 0.72,
  },
  purple: {
    baseColor: '#240845',
    midColor: '#6922a8',
    tipColor: '#b16ce8',
    veinTint: 'rgba(35, 5, 65, 0.28)',
    baseRoughness: 170,
    veinIntensity: 0.65,
  },
  yellow: {
    baseColor: '#b8680a',
    midColor: '#f2b129',
    tipColor: '#ffe37a',
    veinTint: 'rgba(165, 95, 10, 0.18)',
    baseRoughness: 160,
    veinIntensity: 0.5,
  },
  tulipPink: {
    baseColor: '#b32d5e',
    midColor: '#ef6f9c',
    tipColor: '#ffc9db',
    veinTint: 'rgba(170, 50, 95, 0.15)',
    baseRoughness: 110,
    veinIntensity: 0.45,
  },
};

/**
 * Returns cached { map, bumpMap, roughnessMap } for a given species key.
 */
export function getSpeciesTextures(speciesKey) {
  if (textureCache.has(speciesKey)) {
    return textureCache.get(speciesKey);
  }

  const spec = SPECIES_SPECS[speciesKey] || SPECIES_SPECS.roseRed;
  const map = createPetalColorMap(512, spec);
  const { bumpMap, roughnessMap } = createPetalBumpAndRoughness(512, {
    veinIntensity: spec.veinIntensity,
    baseRoughness: spec.baseRoughness,
  });

  const bundle = { map, bumpMap, roughnessMap };
  textureCache.set(speciesKey, bundle);
  return bundle;
}
