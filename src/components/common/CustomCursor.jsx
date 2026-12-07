import { useEffect, useRef, useState } from 'react';

const TRAIL_LENGTH = 5;
const ROSE_COLOR = '#F0B6D2';

/**
 * Desktop-only custom cursor with a glowing rose dot, smooth-lagged outer ring,
 * and trailing glow particles rendered via requestAnimationFrame.
 */
function CustomCursor() {
  const [isDesktop, setIsDesktop] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const desktopQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const updateDeviceType = () => {
      setIsDesktop(desktopQuery.matches);
    };

    updateDeviceType();

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener('change', updateDeviceType);
      return () => desktopQuery.removeEventListener('change', updateDeviceType);
    }

    desktopQuery.addListener(updateDeviceType);
    return () => desktopQuery.removeListener(updateDeviceType);
  }, []);

  useEffect(() => {
    if (!isDesktop) return;

    const target = { x: -100, y: -100 };
    const dotPos = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    const trailPositions = Array.from({ length: TRAIL_LENGTH }, () => ({
      x: -100,
      y: -100,
    }));

    let isVisible = false;
    let isHoveringInteractive = false;
    let rafId = null;

    const setOpacity = (visible) => {
      const opacityValue = visible ? '1' : '0';
      if (dotRef.current) dotRef.current.style.opacity = opacityValue;
      if (ringRef.current) ringRef.current.style.opacity = visible ? '0.85' : '0';
      trailRefs.current.forEach((el, index) => {
        if (el) {
          el.style.opacity = visible
            ? String(((TRAIL_LENGTH - index) / (TRAIL_LENGTH + 1)) * 0.45)
            : '0';
        }
      });
    };

    const handleMouseMove = (event) => {
      target.x = event.clientX;
      target.y = event.clientY;

      if (!isVisible) {
        isVisible = true;
        dotPos.x = target.x;
        dotPos.y = target.y;
        ringPos.x = target.x;
        ringPos.y = target.y;
        trailPositions.forEach((pos) => {
          pos.x = target.x;
          pos.y = target.y;
        });
        setOpacity(true);
      }

      const targetEl = event.target;
      const interactive =
        targetEl instanceof Element &&
        Boolean(
          targetEl.closest(
            'a, button, [role="button"], input, textarea, select, [data-cursor="pointer"]'
          )
        );

      if (interactive !== isHoveringInteractive) {
        isHoveringInteractive = interactive;
        if (ringRef.current) {
          ringRef.current.style.borderColor = interactive
            ? '#E8CF93'
            : 'rgba(240, 182, 210, 0.75)';
        }
      }
    };

    const handleMouseLeave = () => {
      isVisible = false;
      setOpacity(false);
    };

    const handleMouseEnter = () => {
      if (target.x >= 0 && target.y >= 0) {
        isVisible = true;
        setOpacity(true);
      }
    };

    const animate = () => {
      // Smooth lerp for dot (snappy) and outer ring (cinematic lag)
      dotPos.x += (target.x - dotPos.x) * 0.45;
      dotPos.y += (target.y - dotPos.y) * 0.45;

      ringPos.x += (target.x - ringPos.x) * 0.16;
      ringPos.y += (target.y - ringPos.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.x - 4}px, ${dotPos.y - 4}px, 0)`;
      }

      if (ringRef.current) {
        const scale = isHoveringInteractive ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringPos.x - 10}px, ${ringPos.y - 10}px, 0) scale(${scale})`;
      }

      // Update trail chain
      let prevX = dotPos.x;
      let prevY = dotPos.y;
      for (let i = 0; i < TRAIL_LENGTH; i += 1) {
        const pos = trailPositions[i];
        const ease = 0.32 - i * 0.035;
        pos.x += (prevX - pos.x) * ease;
        pos.y += (prevY - pos.y) * ease;
        prevX = pos.x;
        prevY = pos.y;

        const el = trailRefs.current[i];
        if (el) {
          const size = Math.max(2, 6 - i * 0.8);
          el.style.transform = `translate3d(${pos.x - size / 2}px, ${pos.y - size / 2}px, 0)`;
        }
      }

      rafId = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', handleMouseLeave);
    document.documentElement.addEventListener('mouseenter', handleMouseEnter);
    rafId = window.requestAnimationFrame(animate);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      document.documentElement.removeEventListener('mouseleave', handleMouseLeave);
      document.documentElement.removeEventListener('mouseenter', handleMouseEnter);
    };
  }, [isDesktop]);

  if (!isDesktop) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 200,
      }}
    >
      {/* Soft glowing trail */}
      {Array.from({ length: TRAIL_LENGTH }).map((_, index) => {
        const size = Math.max(2, 6 - index * 0.8);
        return (
          <div
            key={index}
            ref={(el) => {
              trailRefs.current[index] = el;
            }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: `${size}px`,
              height: `${size}px`,
              borderRadius: '50%',
              backgroundColor: ROSE_COLOR,
              boxShadow: `0 0 ${8 - index}px rgba(240, 182, 210, 0.6)`,
              pointerEvents: 'none',
              opacity: 0,
              willChange: 'transform',
            }}
          />
        );
      })}

      {/* Outer lagged ring (20px) */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          border: '1.5px solid rgba(240, 182, 210, 0.75)',
          boxShadow:
            '0 0 12px rgba(240, 182, 210, 0.45), inset 0 0 6px rgba(240, 182, 210, 0.2)',
          pointerEvents: 'none',
          opacity: 0,
          transition: 'border-color 0.25s ease, opacity 0.25s ease',
          willChange: 'transform',
        }}
      />

      {/* Inner glowing dot (8px) */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: ROSE_COLOR,
          boxShadow:
            '0 0 10px rgba(240, 182, 210, 0.9), 0 0 20px rgba(240, 182, 210, 0.55)',
          pointerEvents: 'none',
          opacity: 0,
          transition: 'opacity 0.2s ease',
          willChange: 'transform',
        }}
      />
    </div>
  );
}

export default CustomCursor;
