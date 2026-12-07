import { useEffect, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import config from '../../data/birthdayConfig';
import './Letter.css';

/**
 * Reveals the birthday letter with warm stationery styling, GSAP paragraph stagger, and CTA.
 */
function BirthdayLetter({ isOpen, onNext }) {
  const letterRef = useRef(null);

  const paragraphs = useMemo(
    () =>
      config.letter.body
        .split(/\n+/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean),
    []
  );

  useEffect(() => {
    if (!isOpen || !letterRef.current) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      const items = letterRef.current.querySelectorAll('.letter-paper__body p');
      if (items.length === 0) return;

      gsap.fromTo(
        items,
        { opacity: 0, y: prefersReducedMotion ? 0 : 20 },
        {
          opacity: 1,
          y: 0,
          duration: prefersReducedMotion ? 0.01 : 0.75,
          stagger: prefersReducedMotion ? 0 : 0.22,
          delay: prefersReducedMotion ? 0 : 0.45,
          ease: 'power2.out',
        }
      );
    }, letterRef);

    return () => ctx.revert();
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={letterRef}
          className="letter-wrapper"
          initial={{ opacity: 0, y: 36, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.98 }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          <article className="letter-paper" aria-label="Birthday letter">
            <h2 className="letter-paper__greeting">{config.letter.greeting}</h2>

            <div className="letter-paper__body">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <motion.p
              className="letter-paper__closing"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.55 + paragraphs.length * 0.2,
                ease: 'easeOut',
              }}
            >
              {config.letter.closing}
            </motion.p>

            <motion.p
              className="letter-paper__signature"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.75 + paragraphs.length * 0.2,
                ease: 'easeOut',
              }}
            >
              {config.letter.signature}
            </motion.p>
          </article>

          <motion.div
            className="letter-scene__cta"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.95 + paragraphs.length * 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <button
              type="button"
              className="cta-button"
              onClick={onNext}
            >
              <span>Make a Wish 🕯️</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default BirthdayLetter;
