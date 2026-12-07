import React, { useEffect, useRef } from 'react';

const FIREWORK_COLORS = ['#F0B6D2', '#E8CF93', '#F8F2FA', '#302044', '#7C54A8'];

const BURST_PRESETS = [
  { delay: 0, xRatio: 0.25, yRatio: 0.28, color: '#F0B6D2' },
  { delay: 450, xRatio: 0.72, yRatio: 0.24, color: '#E8CF93' },
  { delay: 900, xRatio: 0.48, yRatio: 0.2, color: '#F8F2FA' },
  { delay: 1350, xRatio: 0.62, yRatio: 0.34, color: '#302044' },
];

const Fireworks = ({ isActive }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!isActive) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = null;
    let pendingLaunches = BURST_PRESETS.length;
    const timeouts = [];
    const rockets = [];
    const particles = [];

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const createBurst = (x, y, primaryColor) => {
      const particleCount = 52;
      for (let i = 0; i < particleCount; i += 1) {
        const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.2;
        const speed = 1.6 + Math.random() * 4.2;
        const paletteColor =
          Math.random() < 0.65
            ? primaryColor
            : FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];

        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.012 + Math.random() * 0.012,
          radius: 1.5 + Math.random() * 2,
          color: paletteColor,
        });
      }
    };

    const launchRocket = ({ xRatio, yRatio, color }) => {
      const startX = window.innerWidth * (xRatio + (Math.random() - 0.5) * 0.06);
      const startY = window.innerHeight + 10;
      const targetY = window.innerHeight * yRatio;

      rockets.push({
        x: startX,
        y: startY,
        targetY,
        vx: (Math.random() - 0.5) * 0.8,
        vy: -9.5 - Math.random() * 2.5,
        color,
        trail: [],
      });
    };

    BURST_PRESETS.forEach((preset) => {
      const timeoutId = window.setTimeout(() => {
        pendingLaunches -= 1;
        launchRocket(preset);
      }, preset.delay);
      timeouts.push(timeoutId);
    });

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.trail.push({ x: rocket.x, y: rocket.y });
        if (rocket.trail.length > 10) {
          rocket.trail.shift();
        }

        rocket.x += rocket.vx;
        rocket.y += rocket.vy;
        rocket.vy += 0.12;

        // Draw upward trail
        for (let t = 0; t < rocket.trail.length; t += 1) {
          const point = rocket.trail[t];
          const ratio = (t + 1) / rocket.trail.length;
          ctx.beginPath();
          ctx.arc(point.x, point.y, 2 * ratio, 0, Math.PI * 2);
          ctx.fillStyle = rocket.color;
          ctx.globalAlpha = ratio * 0.7;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = '#F8F2FA';
        ctx.globalAlpha = 1;
        ctx.fill();

        if (rocket.y <= rocket.targetY || rocket.vy >= -0.8) {
          createBurst(rocket.x, rocket.y, rocket.color);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.vx *= 0.98;
        p.vy *= 0.98;
        p.vy += 0.055;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (rockets.length > 0 || particles.length > 0 || pendingLaunches > 0) {
        animationFrameId = window.requestAnimationFrame(render);
      } else {
        animationFrameId = null;
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      timeouts.forEach((id) => window.clearTimeout(id));
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
  }, [isActive]);

  if (!isActive) return null;

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />;
};

export default Fireworks;
