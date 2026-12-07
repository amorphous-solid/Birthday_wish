import { useState } from 'react';
import { motion } from 'framer-motion';
import config from '../../data/birthdayConfig';
import MemoryCard from './MemoryCard';
import PhotoModal from './PhotoModal';
import './MemoryGallery.css';

const headerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

const gridVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.2,
    },
  },
};

const ctaVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: 0.75,
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

export default function MemoryGallery({ onNext, isActive = true }) {
  const [selectedMemory, setSelectedMemory] = useState(null);
  const memories = config?.memories ?? [];

  return (
    <section
      className="memory-gallery"
      aria-labelledby="memory-gallery-heading"
    >
      <motion.header
        className="memory-gallery__header"
        variants={headerVariants}
        initial="hidden"
        animate={isActive ? 'visible' : 'hidden'}
      >
        <h2 id="memory-gallery-heading" className="memory-gallery__title">
          Memories
        </h2>
        <div className="memory-gallery__line" aria-hidden="true" />
      </motion.header>

      <motion.div
        className="memory-gallery__grid"
        variants={gridVariants}
        initial="hidden"
        animate={isActive ? 'visible' : 'hidden'}
      >
        {memories.map((memory, index) => (
          <MemoryCard
            key={memory.id ?? index}
            memory={memory}
            index={index}
            onClick={() => setSelectedMemory(memory)}
          />
        ))}
      </motion.div>

      <motion.div
        className="memory-gallery__cta"
        variants={ctaVariants}
        initial="hidden"
        animate={isActive ? 'visible' : 'hidden'}
      >
        <button type="button" className="cta-button" onClick={onNext}>
          <span>Read Your Letter</span>
          <span className="memory-gallery__cta-arrow" aria-hidden="true">
            &rarr;
          </span>
        </button>
      </motion.div>

      <PhotoModal
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
      />
    </section>
  );
}
