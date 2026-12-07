import { useCallback, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import { Heart, RotateCcw } from 'lucide-react';
import config from '../../data/birthdayConfig';
import { playCelebrationSound } from '../../hooks/useSound';
import './Finale.css';

const BACKGROUND_SPARKLES = [
  { id: 1, top: '8%', left: '12%', delay: '0s', duration: '2.2s' },
  { id: 2, top: '14%', left: '78%', delay: '0.4s', duration: '2.6s' },
  { id: 3, top: '22%', left: '34%', delay: '1.1s', duration: '2.0s' },
  { id: 4, top: '18%', left: '91%', delay: '0.7s', duration: '2.8s' },
  { id: 5, top: '32%', left: '8%', delay: '1.5s', duration: '2.4s' },
  { id: 6, top: '38%', left: '64%', delay: '0.2s', duration: '2.1s' },
  { id: 7, top: '46%', left: '86%', delay: '1.8s', duration: '2.5s' },
  { id: 8, top: '54%', left: '19%', delay: '0.9s', duration: '2.3s' },
  { id: 9, top: '62%', left: '47%', delay: '1.3s', duration: '2.7s' },
  { id: 10, top: '68%', left: '76%', delay: '0.5s', duration: '2.0s' },
  { id: 11, top: '74%', left: '11%', delay: '1.6s', duration: '2.4s' },
  { id: 12, top: '79%', left: '58%', delay: '0.3s', duration: '2.2s' },
  { id: 13, top: '85%', left: '31%', delay: '1.0s', duration: '2.6s' },
  { id: 14, top: '88%', left: '88%', delay: '1.4s', duration: '2.1s' },
  { id: 15, top: '27%', left: '52%', delay: '0.8s', duration: '2.5s' },
];

const FLOATING_HEARTS = [
  { id: 1, left: '10%', top: '72%', size: 18, delay: '0s', duration: '3.8s', filled: true },
  { id: 2, left: '18%', top: '60%', size: 24, delay: '0.6s', duration: '4.2s', filled: false },
  { id: 3, left: '26%', top: '78%', size: 16, delay: '1.2s', duration: '3.6s', filled: true },
  { id: 4, left: '35%', top: '66%', size: 22, delay: '0.3s', duration: '4.5s', filled: true },
  { id: 5, left: '44%', top: '82%', size: 15, delay: '1.8s', duration: '3.9s', filled: false },
  { id: 6, left: '53%', top: '74%', size: 26, delay: '0.9s', duration: '4.1s', filled: true },
  { id: 7, left: '62%', top: '64%', size: 18, delay: '1.5s', duration: '3.7s', filled: false },
  { id: 8, left: '70%', top: '80%', size: 20, delay: '0.4s', duration: '4.4s', filled: true },
  { id: 9, left: '78%', top: '68%', size: 16, delay: '2.1s', duration: '3.8s', filled: true },
  { id: 10, left: '85%', top: '76%', size: 22, delay: '1.1s', duration: '4.0s', filled: false },
  { id: 11, left: '14%', top: '44%', size: 15, delay: '2.4s', duration: '4.3s', filled: true },
  { id: 12, left: '88%', top: '48%', size: 19, delay: '1.7s', duration: '3.9s', filled: true },
];

const FIREWORK_BURSTS = [
  { xRatio: 0.24, yRatio: 0.28, color: '#F0B6D2', secondary: '#F8F2FA' },
  { xRatio: 0.76, yRatio: 0.26, color: '#E8CF93', secondary: '#F8F2FA' },
  { xRatio: 0.5, yRatio: 0.2, color: '#F0B6D2', secondary: '#E8CF93' },
  { xRatio: 0.32, yRatio: 0.42, color: '#E8CF93', secondary: '#F0B6D2' },
  { xRatio: 0.68, yRatio: 0.38, color: '#F8F2FA', secondary: '#F0B6D2' },
];

const GrandFinale = ({ onReplay, isActive }) => {
  const timelineRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const finalRef = useRef(null);
  const replayRef = useRef(null);
  const heartsRef = useRef(null);
  const canvasRef = useRef(null);

  const particlesRef = useRef([]);
  const flashesRef = useRef([]);
  const rafRef = useRef(null);
  const burstTimeoutsRef = useRef([]);

  const stopFireworks = useCallback(() => {
    burstTimeoutsRef.current.forEach((timeoutId) => clearTimeout(timeoutId));
    burstTimeoutsRef.current = [];

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    particlesRef.current = [];
    flashesRef.current = [];

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
  }, []);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(rect.width, window.innerWidth);
    const height = Math.max(rect.height, window.innerHeight);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    return { width, height };
  }, []);

  const spawnBurst = useCallback((burst, width, height) => {
    const originX = burst.xRatio * width;
    const originY = burst.yRatio * height;
    const particleCount = 52;

    flashesRef.current.push({
      x: originX,
      y: originY,
      radius: 4,
      maxRadius: 68,
      alpha: 0.75,
      color: burst.color,
    });

    for (let i = 0; i < particleCount; i += 1) {
      const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.16;
      const speed = 2.1 + Math.random() * 4.4;
      const color = i % 3 === 0 ? burst.secondary : burst.color;

      particlesRef.current.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.008,
        size: 1.5 + Math.random() * 2,
        color,
        trail: [],
      });
    }
  }, []);

  const startFireworksLoop = useCallback(() => {
    if (rafRef.current) return;

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafRef.current = null;
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const width = rect.width || window.innerWidth;
      const height = rect.height || window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      // Draw expanding burst glow rings
      const nextFlashes = [];
      for (const flash of flashesRef.current) {
        flash.radius += (flash.maxRadius - flash.radius) * 0.14;
        flash.alpha *= 0.88;

        if (flash.alpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = flash.alpha;
          ctx.strokeStyle = flash.color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(flash.x, flash.y, flash.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          nextFlashes.push(flash);
        }
      }
      flashesRef.current = nextFlashes;

      // Update and render firework particles with motion trails
      const nextParticles = [];
      for (const p of particlesRef.current) {
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) {
          p.trail.shift();
        }

        p.vx *= 0.965;
        p.vy = p.vy * 0.965 + 0.045;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha > 0.01) {
          ctx.save();
          ctx.lineCap = 'round';

          for (let i = 0; i < p.trail.length; i += 1) {
            const point = p.trail[i];
            const trailProgress = (i + 1) / p.trail.length;
            ctx.globalAlpha = p.alpha * trailProgress * 0.45;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(point.x, point.y, p.size * trailProgress * 0.85, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          nextParticles.push(p);
        }
      }
      particlesRef.current = nextParticles;

      if (particlesRef.current.length > 0 || flashesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);
  }, []);

  const triggerFireworks = useCallback(() => {
    stopFireworks();
    playCelebrationSound();
    const size = syncCanvasSize();
    if (!size) return;

    FIREWORK_BURSTS.forEach((burst, index) => {
      const timeoutId = setTimeout(() => {
        const latestSize = syncCanvasSize() || size;
        spawnBurst(burst, latestSize.width, latestSize.height);
        startFireworksLoop();
      }, index * 580);

      burstTimeoutsRef.current.push(timeoutId);
    });
  }, [spawnBurst, startFireworksLoop, stopFireworks, syncCanvasSize]);

  useEffect(() => {
    const handleResize = () => {
      if (isActive) {
        syncCanvasSize();
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isActive, syncCanvasSize]);

  useEffect(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }

    stopFireworks();
    heartsRef.current?.classList.remove('finale-scene__hearts--active');

    const textElements = [line1Ref.current, line2Ref.current, finalRef.current].filter(Boolean);
    if (textElements.length > 0) {
      gsap.set(textElements, {
        opacity: 0,
        xPercent: -50,
        yPercent: -50,
        y: 22,
      });
    }

    if (replayRef.current) {
      gsap.set(replayRef.current, {
        opacity: 0,
        y: 16,
      });
    }

    if (!isActive) {
      return undefined;
    }

    const tl = gsap.timeline();
    timelineRef.current = tl;

    // 1. Line 1 fades in, holds 3s, fades out
    tl.to(line1Ref.current, {
      opacity: 1,
      y: 0,
      duration: 1.2,
      ease: 'power2.out',
    })
      .to(
        line1Ref.current,
        {
          opacity: 0,
          y: -16,
          duration: 1.0,
          ease: 'power2.in',
        },
        '+=3'
      )
      // 2. Line 2 fades in, holds 3s, fades out
      .to(
        line2Ref.current,
        {
          opacity: 1,
          y: 0,
          duration: 1.2,
          ease: 'power2.out',
        },
        '+=0.3'
      )
      .to(
        line2Ref.current,
        {
          opacity: 0,
          y: -16,
          duration: 1.0,
          ease: 'power2.in',
        },
        '+=3'
      )
      // 3. Final wish fades in and stays visible
      .to(
        finalRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 1.4,
          ease: 'power3.out',
        },
        '+=0.3'
      )
      // 4. Floating hearts appear
      .call(() => {
        heartsRef.current?.classList.add('finale-scene__hearts--active');
      }, null, '+=0.15')
      // 5. Canvas fireworks burst (5 sequential bursts)
      .call(() => {
        triggerFireworks();
      }, null, '+=0.2')
      // 6. Replay button fades in
      .to(
        replayRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'power2.out',
        },
        '+=1.8'
      );

    return () => {
      if (timelineRef.current) {
        timelineRef.current.kill();
        timelineRef.current = null;
      }
      stopFireworks();
    };
  }, [isActive, stopFireworks, triggerFireworks]);

  return (
    <section
      className="finale-scene"
      aria-label="Grand Finale"
      aria-hidden={!isActive}
    >
      {/* Background sparkles */}
      {BACKGROUND_SPARKLES.map((sparkle) => (
        <span
          key={sparkle.id}
          className="finale-scene__sparkle"
          aria-hidden="true"
          style={{
            top: sparkle.top,
            left: sparkle.left,
            animationDelay: sparkle.delay,
            animationDuration: sparkle.duration,
          }}
        />
      ))}

      {/* Canvas fireworks */}
      <canvas
        ref={canvasRef}
        className="finale-scene__fireworks"
        aria-hidden="true"
      />

      {/* Floating hearts */}
      <div ref={heartsRef} className="finale-scene__hearts" aria-hidden="true">
        {FLOATING_HEARTS.map((heart) => (
          <span
            key={heart.id}
            className="finale-scene__heart"
            style={{
              left: heart.left,
              top: heart.top,
              '--heart-delay': heart.delay,
              '--heart-duration': heart.duration,
            }}
          >
            <Heart
              size={heart.size}
              strokeWidth={1.6}
              fill={heart.filled ? 'currentColor' : 'none'}
            />
          </span>
        ))}
      </div>

      {/* Sequenced cinematic messages */}
      <p
        ref={line1Ref}
        className="finale-scene__text finale-scene__text--line1"
      >
        {config.finale.line1}
      </p>

      <p
        ref={line2Ref}
        className="finale-scene__text finale-scene__text--line2"
      >
        {config.finale.line2}
      </p>

      <h2
        ref={finalRef}
        className="finale-scene__text finale-scene__text--final"
      >
        {config.finale.finalWish}, {config.recipientName}{' '}
        <span className="finale-scene__final-emoji" aria-hidden="true">
          ❤️
        </span>
      </h2>

      {/* Replay CTA */}
      <div ref={replayRef} className="finale-scene__replay">
        <motion.button
          type="button"
          className="cta-button finale-scene__replay-button"
          onClick={onReplay}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
        >
          <RotateCcw size={16} aria-hidden="true" />
          <span>{config.finale.replayCTA}</span>
        </motion.button>
      </div>
    </section>
  );
};

export default GrandFinale;
