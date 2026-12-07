import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import config from './data/birthdayConfig';
import useSceneNavigation from './hooks/useSceneNavigation';
import StarField from './components/common/StarField';
import ParticleBackground from './components/common/ParticleBackground';
import CustomCursor from './components/common/CustomCursor';
import BackgroundMusic from './components/common/BackgroundMusic';
import SceneTransition from './components/common/SceneTransition';

import IntroScene from './components/intro/IntroScene';
import BirthdayReveal from './components/birthday/BirthdayReveal';
import MemoryGallery from './components/memories/MemoryGallery';
import LetterScene from './components/letter/LetterScene';
import BirthdayCake from './components/cake/BirthdayCake';
import FlowerBloom from './components/flowers/FlowerBloom';
import GrandFinale from './components/finale/GrandFinale';

export default function App() {
  const { currentScene, isTransitioning, goToScene, nextScene } = useSceneNavigation(0);
  const [musicSignal, setMusicSignal] = useState(0);

  const flowersEnabled = config?.flowers?.enabled !== false;

  // Reset scroll position when transitioning to a new scene
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentScene]);

  const handleStartMusic = useCallback(() => {
    setMusicSignal((prev) => prev + 1);
  }, []);

  const handleEnter = useCallback(() => {
    handleStartMusic();
    nextScene();
  }, [handleStartMusic, nextScene]);

  const handleCakeNext = useCallback(() => {
    if (flowersEnabled) {
      goToScene(5);
    } else {
      goToScene(6);
    }
  }, [flowersEnabled, goToScene]);

  const handleReplay = useCallback(() => {
    goToScene(0);
  }, [goToScene]);

  return (
    <div className="app">
      {/* Persistent background layers & global continuous music */}
      <StarField />
      <ParticleBackground />
      <CustomCursor />
      <BackgroundMusic autoStartSignal={musicSignal} />

      {/* Film grain overlay */}
      <div className="film-grain" />

      {/* Scene transition overlay */}
      <SceneTransition isActive={isTransitioning} />

      {/* Scenes */}
      <AnimatePresence mode="wait">
        {currentScene === 0 && (
          <motion.div
            key="intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <IntroScene
              onEnter={handleEnter}
              onEnterWithMusic={handleStartMusic}
            />
          </motion.div>
        )}

        {currentScene === 1 && (
          <motion.div
            key="birthday"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <BirthdayReveal onNext={nextScene} isActive={currentScene === 1} />
          </motion.div>
        )}

        {currentScene === 2 && (
          <motion.div
            key="memories"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <MemoryGallery onNext={nextScene} isActive={currentScene === 2} />
          </motion.div>
        )}

        {currentScene === 3 && (
          <motion.div
            key="letter"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <LetterScene onNext={nextScene} isActive={currentScene === 3} />
          </motion.div>
        )}

        {currentScene === 4 && (
          <motion.div
            key="cake"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <BirthdayCake onNext={handleCakeNext} isActive={currentScene === 4} />
          </motion.div>
        )}

        {currentScene === 5 && (
          <motion.div
            key="flowers"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <FlowerBloom
              onNext={() => goToScene(6)}
              onStartMusic={handleStartMusic}
              isActive={currentScene === 5}
            />
          </motion.div>
        )}

        {currentScene === 6 && (
          <motion.div
            key="finale"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{ width: '100%' }}
          >
            <GrandFinale onReplay={handleReplay} isActive={currentScene === 6} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
