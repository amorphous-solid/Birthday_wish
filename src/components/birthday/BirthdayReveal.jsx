import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles } from 'lucide-react';
import config from '../../data/birthdayConfig';
import './BirthdayReveal.css';

const BALLOONS = [
  { color: '#F0B6D2', top: '12%', left: '8%', delay: '0s', duration: '4.2s' },      // rose
  { color: '#E8CF93', top: '18%', right: '10%', delay: '0.7s', duration: '4.6s' },   // gold
  { color: '#302044', top: '48%', left: '5%', delay: '1.3s', duration: '3.9s' },     // plum
  { color: '#C8B6FF', top: '42%', right: '6%', delay: '0.4s', duration: '4.4s' },    // lavender
  { color: '#F7C5B8', bottom: '18%', left: '12%', delay: '1.8s', duration: '4.1s' }, // peach
  { color: '#B5EAD7', bottom: '16%', right: '11%', delay: '1.0s', duration: '4.5s' },// mint
];

const SPARKLES = [
  { top: '15%', left: '22%', delay: '0s', duration: '2.1s' },
  { top: '20%', left: '78%', delay: '0.5s', duration: '1.9s' },
  { top: '28%', left: '14%', delay: '1.1s', duration: '2.4s' },
  { top: '32%', left: '85%', delay: '0.3s', duration: '2.0s' },
  { top: '40%', left: '26%', delay: '1.5s', duration: '2.3s' },
  { top: '45%', left: '73%', delay: '0.8s', duration: '1.8s' },
  { top: '60%', left: '18%', delay: '0.4s', duration: '2.2s' },
  { top: '65%', left: '82%', delay: '1.3s', duration: '2.5s' },
  { top: '74%', left: '30%', delay: '0.9s', duration: '2.0s' },
  { top: '78%', left: '68%', delay: '1.7s', duration: '2.1s' },
  { top: '12%', left: '50%', delay: '0.6s', duration: '2.3s' },
  { top: '84%', left: '48%', delay: '1.2s', duration: '1.9s' },
];

const CONFETTI_COLORS = ['#F0B6D2', '#E8CF93', '#302044', '#F8F2FA'];
const CONFETTI_COUNT = 150;
const CONFETTI_DURATION_MS = 3000;

function renderLetterSpans(text, keyPrefix) {
  return Array.from(text).map((char, index) => (
    <span key={`${keyPrefix}-${index}`} aria-hidden="true">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
}

export default function BirthdayReveal({ onNext, isActive = true }) {
  const sceneRef = useRef(null);
  const titleRef = useRef(null);
  const nameRef = useRef(null);
  const subtitleRef = useRef(null);
  const ctaRef = useRef(null);
  const canvasRef = useRef(null);

  // GSAP staggered reveal timeline
  useEffect(() => {
    if (!isActive) return undefined;

    const ctx = gsap.context(() => {
      const titleLetters = titleRef.current?.querySelectorAll('span') ?? [];
      const nameLetters = nameRef.current?.querySelectorAll('span') ?? [];

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        titleLetters,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.04,
        }
      )
        .fromTo(
          nameLetters,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.05,
          },
          '-=0.35'
        )
        .fromTo(
          subtitleRef.current,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
          },
          '-=0.3'
        )
        .fromTo(
          ctaRef.current,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
          },
          '-=0.3'
        );
    }, sceneRef);

    return () => ctx.revert();
  }, [isActive]);

  // Canvas confetti burst (~3 seconds)
  useEffect(() => {
    if (!isActive) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationFrameId = null;
    let width = 0;
    let height = 0;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const originX = width / 2;
    const originY = height / 2;

    const particles = Array.from({ length: CONFETTI_COUNT }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 11;
      return {
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        width: 5 + Math.random() * 6,
        height: 3 + Math.random() * 5,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.25,
        gravity: 0.18 + Math.random() * 0.08,
        drag: 0.985,
      };
    });

    const startTime = performance.now();

    const renderFrame = (now) => {
      const elapsed = now - startTime;
      const fadeProgress = Math.max(0, (elapsed - (CONFETTI_DURATION_MS - 700)) / 700);
      const alpha = Math.max(0, 1 - fadeProgress);

      ctx.clearRect(0, 0, width, height);

      if (elapsed >= CONFETTI_DURATION_MS || alpha <= 0) {
        animationFrameId = null;
        return;
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        ctx.restore();
      }

      animationFrameId = window.requestAnimationFrame(renderFrame);
    };

    animationFrameId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [isActive]);

  const titleText = config.birthday.title || 'Happy Birthday';
  const recipientName = config.recipientName || '';

  return (
    <section
      ref={sceneRef}
      className="birthday-scene"
      aria-label={`${titleText} ${recipientName}`}
    >
      <canvas ref={canvasRef} className="birthday-scene__confetti" aria-hidden="true" />

      {BALLOONS.map((balloon, index) => (
        <div
          key={`balloon-${index}`}
          className="birthday-scene__balloon"
          aria-hidden="true"
          style={{
            backgroundColor: balloon.color,
            top: balloon.top,
            bottom: balloon.bottom,
            left: balloon.left,
            right: balloon.right,
            animationDelay: balloon.delay,
            animationDuration: balloon.duration,
          }}
        />
      ))}

      {SPARKLES.map((sparkle, index) => (
        <div
          key={`sparkle-${index}`}
          className="birthday-scene__sparkle"
          aria-hidden="true"
          style={{
            top: sparkle.top,
            left: sparkle.left,
            animationDelay: sparkle.delay,
            animationDuration: sparkle.duration,
          }}
        />
      ))}

      <div className="birthday-scene__heading">
        <h1 ref={titleRef} className="birthday-scene__title" aria-label={titleText}>
          {renderLetterSpans(titleText, 'title')}
        </h1>

        <h2 ref={nameRef} className="birthday-scene__name" aria-label={recipientName}>
          {renderLetterSpans(recipientName, 'name')}
        </h2>

        <p ref={subtitleRef} className="birthday-scene__subtitle">
          {config.birthday.subtitle}
        </p>
      </div>

      <div ref={ctaRef} className="birthday-scene__cta">
        <button type="button" className="cta-button" onClick={onNext}>
          <span>{config.birthday.cta}</span>
          <Sparkles size={16} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
