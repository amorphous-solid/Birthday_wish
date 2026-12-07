import { useState, useRef, useEffect, useCallback } from 'react';
import {
  startAmbientMusic,
  stopAmbientMusic,
  setAmbientVolume,
  playEnvelopeSound,
  playCandleBlowSound,
  playCelebrationSound,
} from '../utils/audioSynth';

export { playEnvelopeSound, playCandleBlowSound, playCelebrationSound };

let _hasUserInteracted = false;
let listenersAttached = false;

const attachInteractionListeners = () => {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  const markInteracted = () => {
    _hasUserInteracted = true;
  };

  window.addEventListener('pointerdown', markInteracted, { capture: true, once: true });
  window.addEventListener('click', markInteracted, { capture: true, once: true });
  window.addEventListener('keydown', markInteracted, { capture: true, once: true });
};

/**
 * Custom hook for managing audio playback with smooth fades, volume, mute,
 * and automatic Web Audio ambient synth fallback if an audio file is missing.
 */
export function useSound(audioPath, options = {}) {
  const { loop = false, volume: initialVolume = 0.6 } = options;

  const audioRef = useRef(null);
  const isAvailableRef = useRef(Boolean(audioPath));
  const isSynthFallbackRef = useRef(false);
  const wantPlayingRef = useRef(false);
  const fadeRafRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(() =>
    Math.min(1, Math.max(0, initialVolume))
  );
  const [isMuted, setIsMuted] = useState(false);

  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    attachInteractionListeners();
  }, []);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const applyVolume = useCallback((targetVol) => {
    const clamped = Math.min(1, Math.max(0, targetVol));
    if (audioRef.current) {
      try {
        audioRef.current.volume = clamped;
      } catch {
        // Ignore volume assignment errors
      }
    }
    if (isSynthFallbackRef.current) {
      setAmbientVolume(clamped);
    }
  }, []);

  const fadeTo = useCallback(
    (targetVol, durationMs = 900, onComplete) => {
      cancelFade();
      const startVol = audioRef.current ? audioRef.current.volume : 0;
      const startTime = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - startTime) / Math.max(1, durationMs));
        const eased = 1 - Math.pow(1 - progress, 3);
        const nextVol = startVol + (targetVol - startVol) * eased;
        applyVolume(nextVol);

        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onComplete?.();
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    [applyVolume, cancelFade]
  );

  // Cleanup audio instance when path changes or component unmounts
  useEffect(() => {
    isAvailableRef.current = Boolean(audioPath);
    isSynthFallbackRef.current = false;

    return () => {
      cancelFade();
      const audio = audioRef.current;
      if (audio) {
        try {
          audio.pause();
          audio.currentTime = 0;
          audio.removeAttribute('src');
          audio.load();
        } catch {
          // Ignore cleanup errors
        }
        audioRef.current = null;
      }
      if (isSynthFallbackRef.current) {
        stopAmbientMusic();
      }
      setIsPlaying(false);
    };
  }, [audioPath, cancelFade]);

  // Sync loop property
  useEffect(() => {
    if (audioRef.current) {
      try {
        audioRef.current.loop = loop;
      } catch {
        // Ignore
      }
    }
  }, [loop]);

  const getOrCreateAudio = useCallback(() => {
    if (!audioPath || !isAvailableRef.current || typeof Audio === 'undefined') {
      return null;
    }

    if (audioRef.current) {
      return audioRef.current;
    }

    try {
      const audio = new Audio(audioPath);
      audio.loop = loop;
      audio.volume = 0;
      audio.preload = 'auto';

      audio.addEventListener('ended', () => {
        if (!audio.loop) {
          setIsPlaying(false);
        }
      });

      audio.addEventListener('pause', () => {
        if (!wantPlayingRef.current) {
          setIsPlaying(false);
        }
      });

      audio.addEventListener('error', () => {
        isAvailableRef.current = false;
        if (loop) {
          isSynthFallbackRef.current = true;
          if (wantPlayingRef.current) {
            startAmbientMusic();
            setAmbientVolume(isMutedRef.current ? 0 : volumeRef.current);
            setIsPlaying(true);
          }
        } else {
          setIsPlaying(false);
        }
      });

      audioRef.current = audio;
      return audio;
    } catch {
      isAvailableRef.current = false;
      return null;
    }
  }, [audioPath, loop]);

  const play = useCallback(
    async (fadeDurationMs = 1200) => {
      _hasUserInteracted = true;
      wantPlayingRef.current = true;
      const targetVol = isMutedRef.current ? 0 : volumeRef.current;

      const audio = getOrCreateAudio();
      if (!audio) {
        if (loop) {
          isSynthFallbackRef.current = true;
          startAmbientMusic();
          setAmbientVolume(targetVol);
          setIsPlaying(true);
          return true;
        }
        setIsPlaying(false);
        return false;
      }

      try {
        audio.loop = loop;
        if (!audio.loop && audio.ended) {
          audio.currentTime = 0;
        }
        audio.volume = 0;

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          await playPromise;
        }

        setIsPlaying(true);
        fadeTo(targetVol, fadeDurationMs);
        return true;
      } catch {
        if (loop) {
          isSynthFallbackRef.current = true;
          startAmbientMusic();
          setAmbientVolume(targetVol);
          setIsPlaying(true);
          return true;
        }
        setIsPlaying(false);
        return false;
      }
    },
    [fadeTo, getOrCreateAudio, loop]
  );

  const pause = useCallback(
    (fadeDurationMs = 450) => {
      wantPlayingRef.current = false;
      if (isSynthFallbackRef.current) {
        stopAmbientMusic();
        setIsPlaying(false);
        return;
      }

      const audio = audioRef.current;
      if (!audio) {
        setIsPlaying(false);
        return;
      }

      fadeTo(0, fadeDurationMs, () => {
        try {
          audio.pause();
        } catch {
          // Ignore pause errors
        }
        setIsPlaying(false);
      });
    },
    [fadeTo]
  );

  const stop = useCallback(() => {
    wantPlayingRef.current = false;
    cancelFade();
    if (isSynthFallbackRef.current) {
      stopAmbientMusic();
    }

    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
      } catch {
        // Ignore stop errors
      }
    }
    setIsPlaying(false);
  }, [cancelFade]);

  const toggle = useCallback(async () => {
    _hasUserInteracted = true;
    if (isPlaying) {
      pause();
      return false;
    }
    return play();
  }, [isPlaying, pause, play]);

  const setVolume = useCallback(
    (nextVolume) => {
      const clamped = Math.min(1, Math.max(0, nextVolume));
      setVolumeState(clamped);
      volumeRef.current = clamped;
      if (clamped > 0 && isMutedRef.current) {
        setIsMuted(false);
        isMutedRef.current = false;
      }
      cancelFade();
      applyVolume(clamped);
    },
    [applyVolume, cancelFade]
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    cancelFade();
    applyVolume(nextMuted ? 0 : volumeRef.current);
  }, [applyVolume, cancelFade]);

  return {
    play,
    pause,
    stop,
    toggle,
    isPlaying,
    volume,
    setVolume,
    isMuted,
    toggleMute,
  };
}

export default useSound;
