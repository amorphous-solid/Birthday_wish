import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { Heart } from 'lucide-react';
import './Letter.css';

const PARTICLES = [
  { id: 1, top: '-18px', left: '12%', delay: '0s', duration: '3.2s' },
  { id: 2, top: '10%', left: '-22px', delay: '0.6s', duration: '2.8s' },
  { id: 3, top: '75%', left: '-16px', delay: '1.1s', duration: '3.5s' },
  { id: 4, top: '-14px', right: '14%', delay: '0.4s', duration: '3.0s' },
  { id: 5, top: '22%', right: '-24px', delay: '0.9s', duration: '2.9s' },
  { id: 6, top: '80%', right: '-18px', delay: '1.5s', duration: '3.4s' },
  { id: 7, bottom: '-20px', left: '28%', delay: '0.3s', duration: '3.1s' },
  { id: 8, bottom: '-16px', right: '24%', delay: '1.3s', duration: '2.7s' },
];

/**
 * Interactive envelope with floating gold particles, wax seal, and 3D GSAP flap opening.
 */
function Envelope({ onOpen, isOpen }) {
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const hasAnimatedOpenRef = useRef(false);

  const animateFlapOpen = () => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (flapRef.current) {
      gsap.killTweensOf(flapRef.current);
      gsap.set(flapRef.current, { transition: 'none' });
      gsap.fromTo(
        flapRef.current,
        { rotateX: 0, transformOrigin: 'top center' },
        {
          rotateX: 180,
          duration: prefersReducedMotion ? 0.01 : 0.85,
          ease: 'power2.inOut',
          transformOrigin: 'top center',
        }
      );
    }

    if (sealRef.current) {
      gsap.killTweensOf(sealRef.current);
      gsap.to(sealRef.current, {
        scale: 0.75,
        opacity: 0,
        duration: prefersReducedMotion ? 0.01 : 0.35,
        ease: 'power2.out',
      });
    }

    hasAnimatedOpenRef.current = true;
  };

  useEffect(() => {
    if (isOpen && !hasAnimatedOpenRef.current) {
      animateFlapOpen();
    } else if (!isOpen && hasAnimatedOpenRef.current) {
      hasAnimatedOpenRef.current = false;
      if (flapRef.current) {
        gsap.killTweensOf(flapRef.current);
        gsap.set(flapRef.current, { clearProps: 'transform,transition' });
      }
      if (sealRef.current) {
        gsap.killTweensOf(sealRef.current);
        gsap.set(sealRef.current, { clearProps: 'transform,opacity' });
      }
    }
  }, [isOpen]);

  const handleOpen = () => {
    if (isOpen) return;
    animateFlapOpen();
    onOpen?.();
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleOpen();
    }
  };

  return (
    <motion.div
      className={`envelope${isOpen ? ' envelope--open' : ''}`}
      onClick={handleOpen}
      onKeyDown={handleKeyDown}
      role="button"
      tabIndex={isOpen ? -1 : 0}
      aria-label={isOpen ? 'Envelope opened' : 'Open birthday letter envelope'}
      aria-expanded={Boolean(isOpen)}
      whileHover={!isOpen ? { scale: 1.04 } : undefined}
      whileTap={!isOpen ? { scale: 0.98 } : undefined}
      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
    >
      {PARTICLES.map((particle) => (
        <span
          key={particle.id}
          className="envelope__particle"
          aria-hidden="true"
          style={{
            top: particle.top,
            bottom: particle.bottom,
            left: particle.left,
            right: particle.right,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}

      <div className="envelope__body" aria-hidden="true" />

      <div ref={flapRef} className="envelope__flap" aria-hidden="true" />

      <div ref={sealRef} className="envelope__seal" aria-hidden="true">
        <span className="envelope__seal-heart">
          <Heart size={16} fill="currentColor" strokeWidth={1.5} />
        </span>
      </div>
    </motion.div>
  );
}

export default Envelope;
