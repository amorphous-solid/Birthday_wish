
import { useState, useRef, useCallback, useEffect } from 'react';

export const TRANSITION_DURATION = 1200;

// IMPORTANT: Keep this order synchronized with App.jsx
export const SCENE_NAMES = [
  'intro',       // 0
  'birthday',    // 1
  'memories',    // 2
  'letter',      // 3
  'cake',        // 4
  'flowers',     // 5
  'finale',      // 6
];

export const SCENES = SCENE_NAMES;

/**
 * Custom hook for managing multi-scene navigation
 * with cinematic transitions.
 *
 * Scene indexes: 0-6
 */
export function useSceneNavigation(initialScene = 0) {

  const clampedInitial = Math.max(
    0,
    Math.min(SCENE_NAMES.length - 1, initialScene)
  );

  const [currentScene, setCurrentScene] = useState(clampedInitial);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const currentSceneRef = useRef(clampedInitial);
  const isTransitioningRef = useRef(false);

  const swapTimerRef = useRef(null);
  const endTimerRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }

    if (endTimerRef.current !== null) {
      clearTimeout(endTimerRef.current);
      endTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, [clearTimers]);

  const goToScene = useCallback(
    (targetIndex) => {

      if (
        typeof targetIndex !== 'number' ||
        !Number.isFinite(targetIndex)
      ) {
        return;
      }

      // Allow scenes 0 through 6
      const nextIndex = Math.max(
        0,
        Math.min(SCENE_NAMES.length - 1, Math.trunc(targetIndex))
      );

      // Prevent duplicate or overlapping transitions
      if (
        isTransitioningRef.current ||
        nextIndex === currentSceneRef.current
      ) {
        return;
      }

      clearTimers();

      isTransitioningRef.current = true;
      setIsTransitioning(true);

      // Update scene at transition midpoint
      swapTimerRef.current = setTimeout(() => {

        currentSceneRef.current = nextIndex;
        setCurrentScene(nextIndex);

        swapTimerRef.current = null;

      }, TRANSITION_DURATION / 2);

      // Complete transition
      endTimerRef.current = setTimeout(() => {

        isTransitioningRef.current = false;
        setIsTransitioning(false);

        endTimerRef.current = null;

      }, TRANSITION_DURATION);
    },
    [clearTimers]
  );

  const nextScene = useCallback(() => {
    goToScene(currentSceneRef.current + 1);
  }, [goToScene]);

  const prevScene = useCallback(() => {
    goToScene(currentSceneRef.current - 1);
  }, [goToScene]);

  return {
    currentScene,

    currentSceneName: SCENE_NAMES[currentScene],

    isTransitioning,

    goToScene,
    nextScene,
    prevScene,

    scenes: SCENE_NAMES,

    totalScenes: SCENE_NAMES.length,

    transitionDuration: TRANSITION_DURATION,
  };
}

export default useSceneNavigation;
