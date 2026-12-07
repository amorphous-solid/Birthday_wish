import { useEffect, useRef } from 'react';

const PARTICLE_COLORS = [
  { r: 240, g: 182, b: 210 }, // rose #F0B6D2
  { r: 232, g: 207, b: 147 }, // gold #E8CF93
];

/**
 * Canvas-based ambient particle system rendering softly glowing rose and gold particles.
 *
 * @param {Object} props
 * @param {number} [props.particleCount=70] - Number of particles to render.
 * @param {number} [props.speed=0.3] - Base drift speed multiplier.
 */
function ParticleBackground({ particleCount = 70, speed = 0.3 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = null;

    const configureCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    configureCanvas();

    const createParticle = () => {
      const color = PARTICLE_COLORS[Math.random() < 0.55 ? 0 : 1];
      const angle = Math.random() * Math.PI * 2;
      const velocity = (0.35 + Math.random() * 0.85) * speed;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity - 0.08 * speed,
        radius: 1 + Math.random() * 2.2,
        baseAlpha: 0.25 + Math.random() * 0.5,
        pulseSpeed: 0.008 + Math.random() * 0.015,
        pulsePhase: Math.random() * Math.PI * 2,
        color,
      };
    };

    const particles = Array.from({ length: particleCount }, createParticle);

    const handleResize = () => {
      const prevWidth = width;
      const prevHeight = height;
      configureCanvas();

      if (prevWidth > 0 && prevHeight > 0) {
        const scaleX = width / prevWidth;
        const scaleY = height / prevHeight;
        particles.forEach((p) => {
          p.x *= scaleX;
          p.y *= scaleY;
        });
      }
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;
        p.pulsePhase += p.pulseSpeed;

        // Wrap particles gently around viewport boundaries
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;
        if (p.y < -12) p.y = height + 12;
        if (p.y > height + 12) p.y = -12;

        const alpha = p.baseAlpha * (0.65 + 0.35 * Math.sin(p.pulsePhase));
        const { r, g, b } = p.color;

        // Soft outer glow halo
        const glowRadius = p.radius * 4.5;
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius);
        gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
        gradient.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${alpha * 0.45})`);
        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Crisp luminous core
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, alpha + 0.2)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', handleResize);
    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
    };
  }, [particleCount, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}

export default ParticleBackground;
