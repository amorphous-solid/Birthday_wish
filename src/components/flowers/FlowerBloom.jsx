
import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';

import config from '../../data/birthdayConfig';
import BouquetScene3D from './BouquetScene3D';
import './FlowerBloom.css';

// ======================================================
// WEBGL SUPPORT
// ======================================================

function checkWebGLSupport() {
  if (typeof window === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');

    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') ||
        canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

// ======================================================
// WEBGL ERROR BOUNDARY
// ======================================================

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

// ======================================================
// MAIN FLOWER BLOOM COMPONENT
// ======================================================

export default function FlowerBloom({
  onNext,
  onStartMusic,
  isActive = true,
}) {
  const [hasStarted, setHasStarted] = useState(false);
  const [showFinalMessage, setShowFinalMessage] = useState(false);
  const [bloomRunId, setBloomRunId] = useState(0);

  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 768
      : false
  );

  const webglSupported = useMemo(
    () => checkWebGLSupport(),
    []
  );

  const progressRef = useRef(0);
  const timelineRef = useRef(null);

  const flowerConfig = useMemo(
    () => config.flowers || {},
    []
  );

  const totalDuration = useMemo(
    () => Math.max(4, Number(flowerConfig.duration) || 9),
    [flowerConfig.duration]
  );

  // ====================================================
  // RESPONSIVE SCREEN DETECTION
  // ====================================================

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // ====================================================
  // BLOOM ANIMATION
  // ====================================================

  useEffect(() => {
    if (!hasStarted || bloomRunId === 0 || !isActive) {
      return undefined;
    }

    const prefersReducedMotion =
      window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    timelineRef.current?.kill();

    if (prefersReducedMotion) {
      progressRef.current = 1;

      const timer = window.setTimeout(() => {
        setShowFinalMessage(true);
      }, 250);

      return () => window.clearTimeout(timer);
    }

    progressRef.current = 0;

    const timeline = gsap.timeline({
      onComplete: () => {
        setShowFinalMessage(true);
      },
    });

    timeline.to(progressRef, {
      current: 1,
      duration: totalDuration,
      ease: 'power1.inOut',
    });

    timelineRef.current = timeline;

    return () => {
      timeline.kill();
    };
  }, [
    bloomRunId,
    hasStarted,
    isActive,
    totalDuration,
  ]);

  // ====================================================
  // CLEANUP
  // ====================================================

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  // ====================================================
  // START BLOOM
  // ====================================================

  const startBloom = useCallback(() => {
    setHasStarted(true);
    setShowFinalMessage(false);

    progressRef.current = 0;

    setBloomRunId((previous) => previous + 1);

    onStartMusic?.();
  }, [onStartMusic]);

  // ====================================================
  // REPLAY BLOOM
  // ====================================================

  const handleReplay = useCallback(() => {
    setShowFinalMessage(false);

    progressRef.current = 0;

    setBloomRunId((previous) => previous + 1);
  }, []);

  // ====================================================
  // FALLBACK FOR UNSUPPORTED WEBGL
  // ====================================================

  const fallbackNode = (
    <div className="flower-scene__fallback">
      <p>
        A beautiful bouquet of red roses, pink peonies,
        white lilies, purple blossoms, golden flowers,
        and pink tulips blooms for you.
      </p>
    </div>
  );

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <section
      className="flower-scene scene"
      aria-label="3D Blooming Birthday Bouquet"
    >
      {/* Ambient background glow */}

      <div
        className={`flower-scene__ambient-glow ${hasStarted
            ? 'flower-scene__ambient-glow--active'
            : ''
          }`}
        aria-hidden="true"
      />

      {/* INTRO SCREEN */}

      <AnimatePresence mode="wait">
        {!hasStarted && (
          <motion.div
            key="flower-intro"
            className="flower-scene__intro"
            initial={{
              opacity: 0,
              y: 20,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -18,
              scale: 0.96,
            }}
            transition={{
              duration: 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <p className="flower-scene__eyebrow">
              Something timeless is waiting to bloom for you...
            </p>

            <button
              type="button"
              className="cta-button"
              onClick={startBloom}
            >
              <Sparkles size={16} aria-hidden="true" />

              <span>
                {flowerConfig.cta || 'Let Flowers Bloom ✨'}
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D FLOWER SCENE */}

      {hasStarted && (
        <>
          <div className="flower-scene__canvas-wrap">
            {webglSupported ? (
              <WebGLErrorBoundary fallback={fallbackNode}>
                <BouquetScene3D
                  progressRef={progressRef}
                  isMobile={isMobile}
                />
              </WebGLErrorBoundary>
            ) : (
              fallbackNode
            )}
          </div>

          {/* INTERACTION HINT */}

          <motion.div
            className="flower-scene__hint"
            initial={{
              opacity: 0,
              y: 8,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              delay: 1.5,
              duration: 1,
            }}
          >
            <span className="flower-scene__hint-icon">
              ✧
            </span>

            <span>
              {isMobile
                ? 'Drag to explore the bouquet'
                : 'Drag to move · Right-click to rotate'}
            </span>
          </motion.div>
        </>
      )}

      {/* FINAL BIRTHDAY MESSAGE */}

      <AnimatePresence>
        {showFinalMessage && (
          <motion.div
            className="flower-scene__message-wrap"
            initial={{
              opacity: 0,
              y: 24,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: 15,
            }}
            transition={{
              duration: 1.1,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <p className="flower-scene__message">
              {flowerConfig.message ||
                'Like flowers bloom into something beautiful, may your life bloom into endless happiness.'}
            </p>

            <motion.h2
              className="flower-scene__final-title"
              initial={{
                opacity: 0,
                y: 14,
                scale: 0.96,
              }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
              }}
              transition={{
                duration: 0.9,
                delay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {(flowerConfig.finalText || 'Happy Birthday ❤️')
                .replace('❤️', '')
                .trim()}

              {' '}

              <span
                className="flower-scene__final-heart"
                aria-hidden="true"
              >
                ❤️
              </span>
            </motion.h2>

            {/* ACTION BUTTONS */}

            <motion.div
              className="flower-scene__actions"
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                duration: 0.8,
                delay: 0.85,
              }}
            >
              <button
                type="button"
                className="cta-button cta-button--secondary"
                onClick={handleReplay}
              >
                <RotateCcw
                  size={15}
                  aria-hidden="true"
                />

                <span>
                  {flowerConfig.replayCTA || 'Watch Bloom Again'}
                </span>
              </button>

              <button
                type="button"
                className="cta-button"
                onClick={onNext}
              >
                <span>
                  {flowerConfig.nextCTA || 'Grand Finale'}
                </span>

                <ArrowRight
                  size={15}
                  aria-hidden="true"
                />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
