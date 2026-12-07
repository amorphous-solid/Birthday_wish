import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motion, AnimatePresence } from 'framer-motion';
import { Wind, ArrowRight } from 'lucide-react';
import config from '../../data/birthdayConfig';
import Candle from './Candle';
import Fireworks from './Fireworks';
import { playCandleBlowSound, playCelebrationSound } from '../../hooks/useSound';
import './Cake.css';

const BirthdayCake = ({ onNext, isActive }) => {
  const [candlesLit, setCandlesLit] = useState(true);
  const [showFireworks, setShowFireworks] = useState(false);
  const [showWish, setShowWish] = useState(false);

  const sceneRef = useRef(null);
  const wishPromptRef = useRef(null);
  const cakeRef = useRef(null);
  const confettiCanvasRef = useRef(null);
  const confettiRafRef = useRef(null);
  const timersRef = useRef([]);

  useEffect(() => {
    if (!isActive) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        wishPromptRef.current,
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1 }
      ).fromTo(
        cakeRef.current,
        { opacity: 0, y: 32, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 1.1 },
        '-=0.55'
      );
    }, sceneRef);

    return () => ctx.revert();
  }, [isActive]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
      if (confettiRafRef.current !== null) {
        window.cancelAnimationFrame(confettiRafRef.current);
      }
    };
  }, []);

  const launchConfetti = () => {
    const canvas = confettiCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#F0B6D2', '#E8CF93', '#F8F2FA', '#302044'];
    const particles = Array.from({ length: 110 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      return {
        x: width / 2,
        y: height * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.22,
        gravity: 0.17 + Math.random() * 0.06,
      };
    });

    const start = performance.now();
    const render = (now) => {
      const elapsed = now - start;
      const alpha = Math.max(0, 1 - Math.max(0, elapsed - 2200) / 800);
      ctx.clearRect(0, 0, width, height);
      if (alpha <= 0) return;

      for (const p of particles) {
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      confettiRafRef.current = window.requestAnimationFrame(render);
    };

    confettiRafRef.current = window.requestAnimationFrame(render);
  };

  const handleBlowCandles = () => {
    if (!candlesLit) return;

    setCandlesLit(false);
    playCandleBlowSound();

    const confettiTimer = window.setTimeout(() => {
      launchConfetti();
    }, 350);

    const fireworksTimer = window.setTimeout(() => {
      setShowFireworks(true);
      playCelebrationSound();
    }, 650);

    const wishTimer = window.setTimeout(() => {
      setShowWish(true);
    }, 1500);

    timersRef.current.push(confettiTimer, fireworksTimer, wishTimer);
  };

  const candleIndices = Array.from({ length: config.cake.candleCount }, (_, i) => i);

  return (
    <section ref={sceneRef} className="cake-scene scene" aria-label="Birthday Cake">
      <canvas ref={confettiCanvasRef} className="fireworks-canvas" aria-hidden="true" />
      <Fireworks isActive={showFireworks} />

      <h2 ref={wishPromptRef} className="cake-scene__wish-text">
        {config.cake.makeAWish}
      </h2>

      <div className="cake-scene__stage">
        <div
          className={`cake-scene__glow${candlesLit ? '' : ' cake-scene__glow--dimmed'}`}
          aria-hidden="true"
        />

        <div ref={cakeRef} className="cake">
          <div className="cake__candles">
            {candleIndices.map((index) => (
              <Candle key={index} isLit={candlesLit} index={index} />
            ))}
          </div>

          <div className="cake__tier cake__tier--top">
            <div className="cake__frosting" />
          </div>
          <div className="cake__tier cake__tier--middle">
            <div className="cake__frosting" />
          </div>
          <div className="cake__tier cake__tier--bottom">
            <div className="cake__frosting" />
          </div>
          <div className="cake__plate" />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {candlesLit && (
          <motion.div
            key="blow-cta"
            className="cake-scene__cta"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <button
              type="button"
              className="cta-button"
              onClick={handleBlowCandles}
            >
              <Wind size={16} aria-hidden="true" />
              <span>{config.cake.blowCTA}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showWish && (
          <motion.div
            key="revealed-wish"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
          >
            <p className="cake-scene__revealed-wish">{config.cake.wish}</p>

            <motion.div
              className="cake-scene__cta"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <button
                type="button"
                className="cta-button"
                onClick={onNext}
              >
                <span>Continue</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default BirthdayCake;
