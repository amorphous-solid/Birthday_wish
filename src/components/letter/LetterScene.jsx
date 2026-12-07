import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import config from '../../data/birthdayConfig';
import Envelope from './Envelope';
import BirthdayLetter from './BirthdayLetter';
import { playEnvelopeSound } from '../../hooks/useSound';
import './Letter.css';

/**
 * Scene Four — Interactive Letter
 * Coordinates the teaser text, the interactive envelope,
 * and the emotional handwritten birthday letter reveal.
 */
export default function LetterScene({ onNext, isActive = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const sceneRef = useRef(null);
  const envelopeContainerRef = useRef(null);

  useEffect(() => {
    if (!isActive) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        envelopeContainerRef.current,
        { opacity: 0, y: 32, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 1, delay: 0.45, ease: 'power3.out' }
      );
    }, sceneRef);

    return () => ctx.revert();
  }, [isActive]);

  const handleOpenEnvelope = () => {
    if (isOpen) return;
    setIsOpen(true);
    playEnvelopeSound();

    // Animate envelope slightly down as the letter emerges
    if (envelopeContainerRef.current) {
      gsap.to(envelopeContainerRef.current, {
        scale: 0.94,
        y: 8,
        duration: 0.8,
        ease: 'power2.out',
      });
    }
  };

  return (
    <section
      ref={sceneRef}
      className="letter-scene scene"
      aria-label="Personal Birthday Letter"
    >
      <AnimatePresence>
        {!isOpen && (
          <motion.h2
            className="letter-scene__teaser"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          >
            {config.letter.teaser || "There's something I wanted to tell you..."}
          </motion.h2>
        )}
      </AnimatePresence>

      <div
        ref={envelopeContainerRef}
        className="envelope-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: '680px',
        }}
      >
        <Envelope onOpen={handleOpenEnvelope} isOpen={isOpen} />

        <BirthdayLetter isOpen={isOpen} onNext={onNext} />
      </div>
    </section>
  );
}
