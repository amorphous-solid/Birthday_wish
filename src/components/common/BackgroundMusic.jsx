import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Music, Pause, Play, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import useSound from '../../hooks/useSound';
import birthdayConfig from '../../data/birthdayConfig';
import './MusicPlayer.css';

/**
 * Global continuous background music controller.
 * Mounted once at the App root so playback never restarts or resets across scenes.
 */
export function BackgroundMusic({ autoStartSignal = 0 }) {
  const bgConfig = birthdayConfig?.backgroundMusic || {};
  const enabled = bgConfig.enabled !== false;
  const audioSrc =
    bgConfig.src ||
    birthdayConfig?.audio?.customBirthday ||
    birthdayConfig?.audio?.backgroundMusic;
  const loop = bgConfig.loop !== false;
  const defaultVolume = bgConfig.volume ?? birthdayConfig?.audio?.musicVolume ?? 0.5;
  const autoplayAfterInteraction = bgConfig.autoplayAfterInteraction !== false;

  const {
    play,
    pause,
    isPlaying,
    volume,
    setVolume,
    isMuted,
    toggleMute,
  } = useSound(audioSrc, {
    loop,
    volume: defaultVolume,
  });

  const [showVolume, setShowVolume] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const hasStartedOnceRef = useRef(false);
  const userPausedRef = useRef(false);
  const lastSignalRef = useRef(0);

  // Start continuous music only on the first intentional interaction,
  // and never override the user's choice if they explicitly paused it.
  useEffect(() => {
    if (!enabled || !autoplayAfterInteraction) return;
    if (autoStartSignal <= lastSignalRef.current) return;

    lastSignalRef.current = autoStartSignal;

    if (hasStartedOnceRef.current || userPausedRef.current || isPlaying) {
      return;
    }

    hasStartedOnceRef.current = true;
    play(1400).then((started) => {
      if (!started) {
        setAutoplayBlocked(true);
      } else {
        setAutoplayBlocked(false);
      }
    });
  }, [autoStartSignal, autoplayAfterInteraction, enabled, isPlaying, play]);

  if (!enabled) {
    return null;
  }

  const handleTogglePlay = async () => {
    if (isPlaying) {
      userPausedRef.current = true;
      pause(500);
    } else {
      userPausedRef.current = false;
      hasStartedOnceRef.current = true;
      const started = await play(1000);
      setAutoplayBlocked(!started);
    }
  };

  const activeVisualizer = isPlaying && !isMuted && volume > 0;
  const tooltipText = autoplayBlocked
    ? 'Tap to play music ♪'
    : isPlaying
      ? isMuted || volume === 0
        ? 'Music muted'
        : 'Playing birthday melody'
      : 'Play birthday music';

  return (
    <div
      className="music-player-anchor"
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <motion.div
        className={`music-player${isPlaying ? ' music-player--playing' : ''}`}
        initial={{ opacity: 0, y: -14, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        role="region"
        aria-label="Global background music controls"
      >
        <span className="music-player__icon" aria-hidden="true">
          <Music size={14} strokeWidth={1.9} />
        </span>

        <div
          className={`music-visualizer${activeVisualizer ? ' music-visualizer--active' : ''}`}
          aria-hidden="true"
        >
          <span className="music-visualizer__bar" />
          <span className="music-visualizer__bar" />
          <span className="music-visualizer__bar" />
          <span className="music-visualizer__bar" />
        </div>

        <motion.button
          type="button"
          className="music-player__btn music-player__btn--play"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          aria-pressed={isPlaying}
          title={tooltipText}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
        >
          {isPlaying ? (
            <Pause size={14} strokeWidth={2} />
          ) : (
            <Play size={14} strokeWidth={2} style={{ marginLeft: '1px' }} />
          )}
        </motion.button>

        <motion.button
          type="button"
          className="music-player__btn"
          onClick={toggleMute}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          aria-pressed={isMuted}
          title={isMuted ? 'Unmute' : 'Mute'}
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={14} strokeWidth={1.85} />
          ) : (
            <Volume2 size={14} strokeWidth={1.85} />
          )}
        </motion.button>

        <AnimatePresence initial={false}>
          {showVolume && (
            <motion.div
              className="music-player__volume-wrap"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 'auto', opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="music-player__slider"
                aria-label="Music volume"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          className="music-player__btn"
          onClick={() => setShowVolume((prev) => !prev)}
          aria-label="Toggle volume slider"
          aria-expanded={showVolume}
          title="Volume"
          whileHover={{ scale: 1.07 }}
          whileTap={{ scale: 0.93 }}
        >
          <SlidersHorizontal size={13} strokeWidth={1.85} />
        </motion.button>
      </motion.div>

      <AnimatePresence>
        {(showTooltip || autoplayBlocked) && (
          <motion.div
            className="music-player__tooltip"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {tooltipText}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default BackgroundMusic;
