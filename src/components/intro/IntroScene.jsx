import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Music, Sparkles } from 'lucide-react';
import config from '../../data/birthdayConfig';
import './IntroScene.css';

/**
 * Cinematic intro scene that reveals the opening lines and transitions
 * into the main birthday experience via a radial light bloom.
 */
function IntroScene({ onEnter, onEnterWithMusic }) {
  const [mousePos, setMousePos] = useState({ x: -500, y: -500 });
  const [isExiting, setIsExiting] = useState(false);

  const timelineRef = useRef(null);
  const exitTimelineRef = useRef(null);
  const contentRef = useRef(null);
  const text1Ref = useRef(null);
  const text2Ref = useRef(null);
  const ctaRef = useRef(null);
  const bloomRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 1 });
    timelineRef.current = tl;

    tl.fromTo(
      text1Ref.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }
    )
      .fromTo(
        text2Ref.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' },
        '+=0.4'
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 1, ease: 'power3.out' },
        '+=0.4'
      );

    return () => {
      tl.kill();
      exitTimelineRef.current?.kill();
    };
  }, []);

  const handleMouseMove = (event) => {
    setMousePos({ x: event.clientX, y: event.clientY });
  };

  const triggerExit = (withMusic = false) => {
    if (isExiting) return;
    setIsExiting(true);

    if (withMusic && typeof onEnterWithMusic === 'function') {
      onEnterWithMusic();
    }

    timelineRef.current?.kill();

    const exitTl = gsap.timeline({
      onComplete: () => {
        if (typeof onEnter === 'function') {
          onEnter();
        }
      },
    });
    exitTimelineRef.current = exitTl;

    exitTl
      .to(contentRef.current, {
        opacity: 0,
        y: -15,
        duration: 0.6,
        ease: 'power2.in',
      })
      .fromTo(
        bloomRef.current,
        { xPercent: -50, yPercent: -50, scale: 0 },
        {
          xPercent: -50,
          yPercent: -50,
          scale: 3,
          duration: 1.5,
          ease: 'power2.inOut',
        },
        0
      );
  };

  return (
    <section
      className="intro-scene"
      onMouseMove={handleMouseMove}
      aria-label="Introduction"
    >
      <div
        className="intro-scene__nebula intro-scene__nebula--1"
        aria-hidden="true"
      />
      <div
        className="intro-scene__nebula intro-scene__nebula--2"
        aria-hidden="true"
      />

      <div
        className="intro-scene__mouse-glow"
        style={{
          transform: `translate3d(${mousePos.x - 150}px, ${mousePos.y - 150}px, 0)`,
        }}
        aria-hidden="true"
      />

      <div className="intro-scene__content" ref={contentRef}>
        <p className="intro-scene__text-1" ref={text1Ref}>
          {config.intro.line1}
        </p>

        <p className="intro-scene__text-2" ref={text2Ref}>
          {config.intro.line2}
        </p>

        <div className="intro-scene__cta" ref={ctaRef}>
          <button
            type="button"
            className="cta-button"
            onClick={() => triggerExit(true)}
            disabled={isExiting}
          >
            <span>{config.intro.cta}</span>
            <Sparkles
              className="intro-scene__cta-icon"
              size={16}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            className="intro-scene__music-btn"
            onClick={() => triggerExit(true)}
            disabled={isExiting}
          >
            <Music size={13} aria-hidden="true" />
            <span>Enter with Music ♪</span>
          </button>
        </div>
      </div>

      <div
        className="intro-scene__bloom"
        ref={bloomRef}
        aria-hidden="true"
      />
    </section>
  );
}

export default IntroScene;
