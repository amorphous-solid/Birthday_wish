import { useMemo } from 'react';

const STAR_COUNT = 150;
const LAYER_COUNT = 3;

// Deterministic PRNG (Mulberry32) so star layout stays pure and stable across renders
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAYER_CONFIGS = [
  { driftDuration: '28s', driftDirection: 'normal', opacity: 0.55 },
  { driftDuration: '19s', driftDirection: 'reverse', opacity: 0.78 },
  { driftDuration: '13s', driftDirection: 'normal', opacity: 0.95 },
];

/**
 * Multi-layered CSS-animated star field covering the viewport with 150 stars.
 */
function StarField() {
  const layers = useMemo(() => {
    const rand = createSeededRandom(20261201);
    const grouped = Array.from({ length: LAYER_COUNT }, () => []);

    for (let i = 0; i < STAR_COUNT; i += 1) {
      const layerIndex = i % LAYER_COUNT;

      // Scale size (1-3px) and twinkle speed subtly by depth layer
      const minSize = 1 + layerIndex * 0.45;
      const maxSize = 1.8 + layerIndex * 0.6;
      const size = Number((minSize + rand() * (maxSize - minSize)).toFixed(2));

      const minDuration = 5.2 - layerIndex * 1.1;
      const duration = Number((minDuration + rand() * 2.5).toFixed(2));
      const delay = Number((rand() * 6).toFixed(2));

      const colorRoll = rand();
      let color = '#F8F2FA'; // soft-white
      if (colorRoll > 0.88) {
        color = '#E8CF93'; // gold
      } else if (colorRoll > 0.74) {
        color = '#F0B6D2'; // rose
      }

      grouped[layerIndex].push({
        id: i,
        top: `${(rand() * 100).toFixed(3)}%`,
        left: `${(rand() * 100).toFixed(3)}%`,
        size,
        duration,
        delay,
        color,
        hasGlow: size >= 2.2,
      });
    }

    return grouped;
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      {layers.map((stars, layerIndex) => {
        const layerConfig = LAYER_CONFIGS[layerIndex];
        return (
          <div
            key={layerIndex}
            style={{
              position: 'absolute',
              inset: '-16px',
              opacity: layerConfig.opacity,
              animation: `float ${layerConfig.driftDuration} ease-in-out infinite ${layerConfig.driftDirection}`,
              willChange: 'transform',
            }}
          >
            {stars.map((star) => (
              <span
                key={star.id}
                style={{
                  position: 'absolute',
                  top: star.top,
                  left: star.left,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  borderRadius: '50%',
                  backgroundColor: star.color,
                  boxShadow: star.hasGlow
                    ? `0 0 ${star.size * 3}px ${star.color}`
                    : 'none',
                  animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
                  willChange: 'transform, opacity',
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export default StarField;
